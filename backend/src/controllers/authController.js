import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import HttpError from "../utils/HttpError.js";
import logger from "../utils/logger.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000
});

function setSessionCookie(res, user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
  res.cookie("pulseworks_token", token, cookieOptions());
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  setSessionCookie(res, user);
  logger.info("User registered", { userId: user.id });
  res.status(201).json({ user });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  if (!user || !user.isActive || !(await bcrypt.compare(req.body.password, user.password))) {
    logger.warn("Login rejected", { email: req.body.email });
    throw new HttpError(401, "Email or password is incorrect");
  }
  setSessionCookie(res, user);
  logger.info("User logged in", { userId: user.id });
  res.json({ user });
});

export const logout = (req, res) => {
  res.clearCookie("pulseworks_token", { ...cookieOptions(), maxAge: undefined });
  logger.info("User logged out", { userId: req.user.id });
  res.json({ message: "Signed out successfully" });
};

export const me = (req, res) => res.json({ user: req.user });
