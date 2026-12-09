import { Notification } from "../models/Notification.js";
import { recordActivity } from "../utils/auditActivity.js";

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ success: false, message: "Unable to load notifications" });
  }
};

export const addNotification = async (req, res) => {
  try {
    const notification = new Notification(req.body);
    await notification.save();
    await recordActivity({ type: "notification", action: "created", details: "Notification created", reference: String(notification._id), user: req.user.userId });
    res.status(201).json(notification);
  } catch (err) {
    res.status(400).json({ success: false, message: "Unable to create notification" });
  }
};
