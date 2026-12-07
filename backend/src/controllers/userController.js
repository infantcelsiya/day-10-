import User from "../models/User.js";
import Task from "../models/Task.js";
import asyncHandler from "../utils/asyncHandler.js";
import HttpError from "../utils/HttpError.js";
import logger from "../utils/logger.js";

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ name: 1 });
  res.json({ users });
});

export const listTeam = asyncHandler(async (req, res) => {
  const users = await User.find({ isActive: true, _id: { $ne: req.user.id } }).sort({ name: 1 }).select("name email role");
  res.json({ users });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found");
  const tasks = await Task.find({ assignedTo: user.id }).sort({ updatedAt: -1 }).limit(20).select("title status priority dueDate updatedAt");
  res.json({ user, tasks });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  if (role === undefined && isActive === undefined) throw new HttpError(400, "Provide a role or active status to update");
  if (req.params.id === req.user.id && (role === "member" || isActive === false)) {
    throw new HttpError(400, "You cannot remove your own admin access or deactivate your account");
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, "User not found");
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();
  logger.info("Admin updated user", { actorId: req.user.id, targetId: user.id, role: user.role, isActive: user.isActive });
  res.json({ user });
});
