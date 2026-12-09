import mongoose from "mongoose";

const telegramUpdateSchema = new mongoose.Schema(
  { updateId: { type: Number, required: true, unique: true, index: true }, source: { type: String, required: true } },
  { timestamps: true }
);

export const TelegramUpdate = mongoose.model("TelegramUpdate", telegramUpdateSchema);
