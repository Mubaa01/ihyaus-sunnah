import { TelegramUpdate } from "../models/TelegramUpdate.js";

export const claimTelegramUpdate = async (updateId, source) => {
  if (!Number.isInteger(updateId)) return true;
  try {
    await TelegramUpdate.create({ updateId, source });
    return true;
  } catch (error) {
    if (error?.code === 11000) return false;
    throw error;
  }
};

export const releaseTelegramUpdate = async (updateId, source) => {
  if (!Number.isInteger(updateId)) return;
  try {
    await TelegramUpdate.deleteOne({ updateId, source });
  } catch (error) {
    console.error("Telegram update claim could not be released:", error.message);
  }
};
