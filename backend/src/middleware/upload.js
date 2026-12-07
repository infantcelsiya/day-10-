import multer from "multer";
import HttpError from "../utils/HttpError.js";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) return callback(new HttpError(400, "Only JPG, PNG, WEBP, and PDF files are allowed"));
    callback(null, true);
  }
});
