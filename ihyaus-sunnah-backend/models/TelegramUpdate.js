import mongoose from "mongoose";

const telegramUpdateSchema = new mongoose.Schema(
  { updateId: { type: Number, required: true, unique: true, index: true }, source: { type: String, required: true } },
  { timestamps: true }
);

telegramUpdateSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const TelegramUpdate = mongoose.model("TelegramUpdate", telegramUpdateSchema);
