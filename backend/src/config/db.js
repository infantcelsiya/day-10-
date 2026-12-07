import mongoose from "mongoose";
import logger from "../utils/logger.js";

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  await mongoose.connect(process.env.MONGODB_URI);
  logger.info("Connected to MongoDB");
}
