import mongoose from "mongoose";
import multer from "multer";
import logger from "../utils/logger.js";

export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(error, req, res, _next) {
  let status = error.status || 500;
  let message = error.message || "Internal server error";
  if (error instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(", ");
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = "Invalid resource identifier";
  } else if (error.code === 11000) {
    status = 409;
    message = "An account with that email already exists";
  } else if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "Files must be 5 MB or smaller";
  }
  logger.error("Request failed", { status, message, method: req.method, path: req.originalUrl, userId: req.user?._id?.toString() });
  res.status(status).json({ message: status === 500 ? "An unexpected server error occurred" : message });
}
