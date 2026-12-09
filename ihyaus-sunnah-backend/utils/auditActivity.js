import { Activity } from "../models/Activity.js";

export const recordActivity = async ({ type, action, details, reference, user }) => {
  try {
    await Activity.create({ type, action, details, reference, user });
  } catch (error) {
    console.error("Audit event could not be recorded:", error.message);
  }
};
