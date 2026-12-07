import User from "../models/User.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";
import HttpError from "../utils/HttpError.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50).populate("task", "title");
  res.json({ notifications });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { readAt: new Date() },
    { new: true }
  );
  if (!notification) throw new HttpError(404, "Notification not found");
  res.json({ notification });
});

export const messageHistory = asyncHandler(async (req, res) => {
  if (req.params.userId === req.user.id) throw new HttpError(400, "Choose another team member");
  const otherUser = await User.findOne({ _id: req.params.userId, isActive: true });
  if (!otherUser) throw new HttpError(404, "User not found");
  const messages = await Message.find({
    $or: [
      { sender: req.user.id, recipient: otherUser.id },
      { sender: otherUser.id, recipient: req.user.id }
    ]
  }).sort({ createdAt: 1 }).limit(300).populate("sender recipient", "name email");
  res.json({ messages });
});
