import mongoose from "mongoose";
import { Research, researchCategories, researchTypes } from "../models/Research.js";
import { saveTelegramMessageAsResearch } from "../services/telegramResearchService.js";
import { isAdminUser } from "../middleware/authMiddleware.js";
import { pickAllowedFields } from "../utils/pickAllowedFields.js";
import { recordActivity } from "../utils/auditActivity.js";
import { claimTelegramUpdate, releaseTelegramUpdate } from "../utils/telegramUpdate.js";

const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MAX_PDF_BYTES = 25 * 1024 * 1024;

const fetchWithTimeout = async (url, options = {}, timeoutMs = 20000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const buildResearchFilter = ({ category, type, programId, status, search }) => {
  const filter = {};

  if (category) filter.researchCategory = category;
  if (type) filter.researchType = type;
  if (programId) filter.programId = programId;
  if (status) filter.status = status;
  if (search) {
    const regex = { $regex: escapeRegExp(search), $options: "i" };
    filter.$or = [
      { title: regex },
      { summary: regex },
      { author: regex },
      { tags: regex },
    ];
  }

  return filter;
};

const canViewResearch = (research, req) =>
  Boolean(research && (isAdminUser(req.user) || research.status === "published"));

export const createResearch = async (req, res) => {
  try {
    const data = pickAllowedFields(req.body, ["title", "author", "researchCategory", "researchType", "staffId", "programId", "status", "summary", "pdfUrl", "pdfFileName", "pdfKey", "imageUrl", "imageFileName", "imageKey", "tags"]);
    const research = await Research.create(data);
    res.status(201).json({ success: true, message: "Research created successfully", data: research });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const getAllResearch = async (req, res) => {
  try {
    const filter = buildResearchFilter(req.query);
    if (!isAdminUser(req.user)) filter.status = "published";

    const research = await Research.find(filter)
      .populate("staffId", "name image position role sections")
      .sort({ createdAt: -1 });
    res.json({
      success: true,
      data: research,
      meta: {
        total: research.length,
        categories: researchCategories,
        types: researchTypes,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getResearchById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid research ID" });
    }

    const research = await Research.findById(id).populate("staffId", "name image position role sections");
    if (!canViewResearch(research, req)) {
      return res.status(404).json({ success: false, message: "Research not found" });
    }

    res.json({ success: true, data: research });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getTelegramResearchUrl = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid research ID" });
    }

    const research = await Research.findById(id);
    if (!canViewResearch(research, req)) {
      return res.status(404).json({ success: false, message: "Research not found" });
    }

    const hasTelegramSource = research.provider === "telegram" || Boolean(research.telegramFileId);

    if (!hasTelegramSource) {
      return res.json({
        success: true,
        data: {
          url: research.pdfUrl || null,
          provider: research.provider || "local",
        },
      });
    }

    if (research.pdfUrl && /^(https?:)?\/\//i.test(research.pdfUrl)) {
      return res.json({
        success: true,
        data: {
          url: research.pdfUrl,
          provider: research.provider || "local",
        },
      });
    }

    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return res.status(500).json({ success: false, message: "Telegram bot token is not configured" });
    }

    if (!research.telegramFileId) {
      return res.status(404).json({ success: false, message: "Telegram file reference is missing" });
    }

    const url = `${req.protocol}://${req.get("host")}/api/research/${research._id}/pdf`;

    if (req.query.redirect === "1") {
      return res.redirect(url);
    }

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

export const getTelegramResearchPdf = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid research ID" });
    }

    const research = await Research.findById(id);
    if (!canViewResearch(research, req)) {
      return res.status(404).json({ success: false, message: "Research not found" });
    }

    if (research.provider !== "telegram") {
      if (!research.pdfUrl) {
        return res.status(404).json({ success: false, message: "PDF not found" });
      }

      return res.redirect(research.pdfUrl);
    }

    if (!process.env.TELEGRAM_BOT_TOKEN) {
      return res.status(500).json({ success: false, message: "Telegram bot token is not configured" });
    }

    if (!research.telegramFileId) {
      return res.status(404).json({ success: false, message: "Telegram file reference is missing" });
    }

    const response = await fetchWithTimeout(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/getFile?file_id=${research.telegramFileId}`
    );
    const payload = await response.json();

    if (!payload.ok || !payload.result?.file_path) {
      return res.status(502).json({
        success: false,
        message: payload.description || "Unable to get Telegram file URL",
      });
    }

    const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${payload.result.file_path}`;
    const fileResponse = await fetchWithTimeout(fileUrl);

    if (!fileResponse.ok) {
      return res.status(502).json({
        success: false,
        message: "Unable to download Telegram PDF",
      });
    }

    const contentLength = Number(fileResponse.headers.get("content-length") || 0);
    if (contentLength > MAX_PDF_BYTES) {
      return res.status(413).json({ success: false, message: "PDF exceeds the maximum allowed size" });
    }

    const fileName =
      research.pdfFileName ||
      research.telegramFileName ||
      `${research.title || "research"}.pdf`;
    const asciiFileName = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/"/g, "'");
    const disposition = req.query.download === "1" ? "attachment" : "inline";
    const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
    if (fileBuffer.length > MAX_PDF_BYTES) {
      return res.status(413).json({ success: false, message: "PDF exceeds the maximum allowed size" });
    }
    if (fileBuffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(415).json({ success: false, message: "Telegram file is not a valid PDF" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${disposition}; filename="${asciiFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`
    );
    res.removeHeader("X-Frame-Options");
    res.setHeader(
      "Content-Security-Policy",
      "frame-ancestors https://ihyau.netlify.app https://*.netlify.app http://localhost:5173 http://localhost:4173 http://localhost:3000"
    );
    res.setHeader("Content-Length", fileBuffer.length);
    res.setHeader("Cache-Control", "private, max-age=300");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(fileBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const ingestTelegramResearch = async (req, res) => {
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
      const claimed = await claimTelegramUpdate(req.body.update_id, "research");
      if (!claimed) return res.json({ success: true, message: "Telegram update already processed" });
    }

    const message = req.body.channel_post || req.body.message;
    if (!message) {
      return res.json({ success: true, message: "No Telegram message to process" });
    }

    const result = await saveTelegramMessageAsResearch(message);
    if (result.skipped) {
      return res.json({ success: true, message: result.message });
    }

    await recordActivity({ type: "research", action: "telegram_ingested", details: "Telegram research record ingested", reference: String(result.research._id), user: null });

    res.status(201).json({
      success: true,
      message: "Telegram research saved successfully",
      data: result.research,
    });
  } catch (error) {
    await releaseTelegramUpdate(req.body?.update_id, "research");
    res.status(error.statusCode || 500).json({ success: false, message: "Request could not be completed" });
  }
};

export const updateResearch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid research ID" });
    }

    const updates = pickAllowedFields(req.body, ["title", "author", "researchCategory", "researchType", "staffId", "programId", "status", "summary", "pdfUrl", "pdfFileName", "pdfKey", "imageUrl", "imageFileName", "imageKey", "tags"]);
    const updated = await Research.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("staffId", "name image position role sections");
    if (!updated) return res.status(404).json({ success: false, message: "Research not found" });
    if (Object.prototype.hasOwnProperty.call(updates, "status")) {
      await recordActivity({ type: "research", action: "publication_status_changed", details: `Status changed to ${updates.status}`, reference: String(updated._id), user: req.user.userId });
    }
    res.json({ success: true, message: "Research updated successfully", data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const deleteResearch = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid research ID" });
    }

    const deleted = await Research.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Research not found" });
    await recordActivity({ type: "research", action: "deleted", details: "Research record deleted", reference: String(id), user: req.user.userId });
    res.json({ success: true, message: "Research deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};
