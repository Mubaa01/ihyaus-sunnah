import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
      default: "Admin User",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 12,
      select: false,
    },
    avatar: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["director", "admin", "staff"], default: "admin" },
    isActive: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: true },
    sessionVersion: { type: Number, default: 0 },
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    lastLoginAt: Date,
    passwordChangedAt: Date,
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
