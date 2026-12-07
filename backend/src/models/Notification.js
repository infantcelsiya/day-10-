import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null },
    message: { type: String, required: true, maxlength: 240 },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
