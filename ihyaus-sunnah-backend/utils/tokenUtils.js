import jwt from "jsonwebtoken";

export const BCRYPT_SALT_ROUNDS = 12;

export const generateToken = (userId, role, sessionVersion = 0, expiresIn = "24h") =>
  jwt.sign({ userId: String(userId), role, sessionVersion }, process.env.JWT_SECRET, { expiresIn });

export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

export const generateResetToken = () =>
  jwt.sign({ purpose: "password-reset", timestamp: Date.now() }, process.env.JWT_SECRET, { expiresIn: "1h" });
