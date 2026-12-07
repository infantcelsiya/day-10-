import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import HttpError from "../utils/HttpError.js";

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.pulseworks_token;
  if (!token) throw new HttpError(401, "Please sign in to continue");
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Your session is invalid or has expired");
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) throw new HttpError(401, "Your account is unavailable");
  req.user = user;
  next();
});

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "You do not have permission to do that"));
    next();
  };
}
