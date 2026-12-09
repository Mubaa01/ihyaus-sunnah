import { Media } from "../models/Media.js";
import { Playlist } from "../models/Playlist.js";
import { saveTelegramMessageAsMedia } from "../services/telegramMediaService.js";
import { isAdminUser } from "../middleware/authMiddleware.js";
import { Readable } from "node:stream";
import { recordActivity } from "../utils/auditActivity.js";
import { claimTelegramUpdate, releaseTelegramUpdate } from "../utils/telegramUpdate.js";
import { pickAllowedFields } from "../utils/pickAllowedFields.js";

const MAX_MEDIA_BYTES = 100 * 1024 * 1024;

const fetchWithTimeout = async (url, options = {}, timeoutMs = 20000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const canAccessMedia = (media, req) => {
  if (!media) return false;
  if (media.visibility !== "private") return true;
  return isAdminUser(req.user);
};

const denyPrivateMedia = (res) =>
  res.status(404).json({ success: false, message: "Media not found" });

const proxyTelegramFile = async (req, res, fileId, contentType) => {
  const metadataResponse = await fetchWithTimeout(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getFile?file_id=${encodeURIComponent(fileId)}`
  );
  const metadata = await metadataResponse.json();

  if (!metadata.ok || !metadata.result?.file_path) {
    return res.status(502).json({ success: false, message: metadata.description || "Unable to get Telegram file" });
  }

  const headers = {};
  if (req.headers.range) headers.Range = req.headers.range;

  const fileResponse = await fetchWithTimeout(
    `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${metadata.result.file_path}`,
    { headers }
  );

  if (!fileResponse.ok && fileResponse.status !== 206) {
    return res.status(502).json({ success: false, message: "Unable to download Telegram file" });
  }

  const contentLength = Number(fileResponse.headers.get("content-length") || 0);
  if (contentLength > MAX_MEDIA_BYTES) {
    return res.status(413).json({ success: false, message: "Media exceeds the maximum allowed size" });
  }

  res.status(fileResponse.status);
  for (const header of ["content-type", "content-length", "content-range", "accept-ranges"]) {
    const value = fileResponse.headers.get(header);
    if (value) res.setHeader(header, value);
  }
  if (contentType && !res.getHeader("content-type")) res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", "private, max-age=300");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const stream = Readable.fromWeb(fileResponse.body);
  req.on("close", () => stream.destroy());
  stream.pipe(res);
};

const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createMedia = async (req, res) => {
  try {
    const data = pickAllowedFields(req.body, ["title", "description", "mediaCategory", "type", "staffId", "playlistId", "visibility", "url", "thumbnail", "tags"]);
    const media = await Media.create(data);
    await recordActivity({ type: "media", action: "created", details: "Media record created", reference: String(media._id), user: req.user.userId });
    res.status(201).json({ success: true, message: "Media created successfully", data: media });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const getAllMedia = async (req, res) => {
  try {
    const { category, type, staffId, playlistId, visibility, search } = req.query;
    const filter = {};
    if (category) filter.mediaCategory = category;
    if (type) filter.type = type;
    if (staffId) filter.staffId = staffId;
    if (playlistId) filter.playlistId = playlistId;

    // Anonymous/public callers always see public media only.
    // Admins may filter or list all (including private).
    if (!isAdminUser(req.user)) {
      filter.visibility = "public";
    } else if (visibility) {
      filter.visibility = visibility;
    }

    if (search) {
      const escaped = escapeRegExp(search);
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
        { tags: { $in: [new RegExp(escaped, "i")] } }
      ];
    }

    const media = await Media.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: media });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getTelegramMediaUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const media = await Media.findById(id);

    if (!media || !canAccessMedia(media, req)) {
      return denyPrivateMedia(res);
    }

    if (media.provider !== "telegram") {
      return res.json({ success: true, data: { url: media.url, provider: media.provider } });
    }

    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return res.status(500).json({
        success: false,
        message: "Telegram bot token is not configured",
      });
    }

    const url = `${req.protocol}://${req.get("host")}/api/media/${media._id}/telegram-file`;

    res.json({
      success: true,
      data: {
        url,
        provider: "telegram",
        proxied: true,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getTelegramMediaFile = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media || !canAccessMedia(media, req)) return denyPrivateMedia(res);
    if (media.provider !== "telegram" || !media.telegramFileId) {
      return res.status(404).json({ success: false, message: "Telegram file not found" });
    }
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return res.status(500).json({ success: false, message: "Telegram bot token is not configured" });
    }
    return proxyTelegramFile(req, res, media.telegramFileId);
  } catch (error) {
    return res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getTelegramThumbnail = async (req, res) => {
  try {
    const { id } = req.params;
    const media = await Media.findById(id);

    if (!media || !canAccessMedia(media, req)) {
      return denyPrivateMedia(res);
    }

    if (media.thumbnail) {
      return res.redirect(media.thumbnail);
    }

    if (!media.telegramThumbnailFileId) {
      return res.status(404).json({ success: false, message: "Thumbnail not found" });
    }

    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return res.status(500).json({
        success: false,
        message: "Telegram bot token is not configured",
      });
    }

    return proxyTelegramFile(req, res, media.telegramThumbnailFileId, "image/jpeg");
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getTelegramThumbnailUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const media = await Media.findById(id);

    if (!media || !canAccessMedia(media, req)) {
      return denyPrivateMedia(res);
    }

    const thumbnailUrl = getMediaThumbnailUrl(req, media);
    if (!thumbnailUrl) {
      return res.status(404).json({ success: false, message: "Thumbnail not found" });
    }

    res.json({ success: true, data: { url: thumbnailUrl } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = pickAllowedFields(req.body, ["title", "description", "mediaCategory", "type", "staffId", "playlistId", "visibility", "url", "thumbnail", "tags"]);
    const updated = await Media.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, message: "Media not found" });
    await recordActivity({ type: "media", action: "updated", details: "Media record updated", reference: String(updated._id), user: req.user.userId });
    res.json({ success: true, message: "Media updated successfully", data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Media.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Media not found" });
    await recordActivity({ type: "media", action: "deleted", details: "Media record deleted", reference: String(id), user: req.user.userId });
    res.json({ success: true, message: "Media deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const ingestTelegramMedia = async (req, res) => {
  try {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const receivedSecret = req.headers["x-telegram-bot-api-secret-token"];

    if (!expectedSecret) {
      return res.status(503).json({ success: false, message: "Telegram webhook secret is not configured" });
    }

    if (receivedSecret !== expectedSecret) {
      return res.status(401).json({ success: false, message: "Invalid Telegram webhook secret" });
    }

    if (Number.isInteger(req.body.update_id)) {
      const claimed = await claimTelegramUpdate(req.body.update_id, "media");
      if (!claimed) return res.json({ success: true, message: "Telegram update already processed" });
    }

    const message = req.body.channel_post || req.body.message;
    if (!message) {
      return res.json({ success: true, message: "No Telegram message to process" });
    }

    const result = await saveTelegramMessageAsMedia(message);
    if (result.skipped) {
      return res.json({ success: true, message: result.message });
    }

    await recordActivity({ type: "media", action: "telegram_ingested", details: "Telegram media record ingested", reference: String(result.media._id), user: null });

    res.status(201).json({
      success: true,
      message: "Telegram media saved successfully",
      data: result.media,
    });
  } catch (error) {
    await releaseTelegramUpdate(req.body?.update_id, "media");
    res.status(error.statusCode || 500).json({ success: false, message: "Request could not be completed" });
  }
};

// Playlist Controllers
export const createPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.create(pickAllowedFields(req.body, ["playlistName", "mediaType", "trusteeId"]));
    await recordActivity({ type: "playlist", action: "created", details: "Playlist created", reference: String(playlist._id), user: req.user.userId });
    res.status(201).json({ success: true, message: "Playlist created successfully", data: playlist });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const updatePlaylist = async (req, res) => {
  try {
    const updates = pickAllowedFields(req.body, ["playlistName", "mediaType", "trusteeId"]);
    const playlist = await Playlist.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!playlist) {
      return res.status(404).json({ success: false, message: "Playlist not found" });
    }
    await recordActivity({ type: "playlist", action: "updated", details: "Playlist updated", reference: String(playlist._id), user: req.user.userId });

    res.json({ success: true, message: "Playlist updated successfully", data: playlist });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const getPlaylists = async (req, res) => {
  try {
    const { trusteeId, mediaType } = req.query;
    const filter = {};
    if (trusteeId) filter.trusteeId = trusteeId;
    if (mediaType) filter.mediaType = mediaType;

    const playlists = await Playlist.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: playlists });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

const getMediaThumbnailUrl = (req, media) => {
  if (media.thumbnail) return media.thumbnail;
  if (!media.telegramThumbnailFileId) return "";

  return `${req.protocol}://${req.get("host")}/api/media/${media._id}/telegram-thumbnail`;
};
