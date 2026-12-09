import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const strongPassword = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[0-9]/, "Password must include a number")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character");

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password is required"),
  newPassword: strongPassword,
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email format"),
  role: z.enum(["director", "admin", "staff"]),
  temporaryPassword: strongPassword,
});

export const forgotPasswordSchema = z.object({ email: z.string().email("Invalid email format") });
export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email"),
  code: z.string().min(3, "Reset code is required"),
  newPassword: strongPassword,
});
