import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import User from "../models/User.js";
import Message from "../models/Message.js";
import { corsOptions } from "../config/cors.js";
import logger from "../utils/logger.js";

let io;
const connectedUsers = new Map();

export function getIO() {
  return io;
}

export function initializeSockets(httpServer) {
  io = new Server(httpServer, { cors: corsOptions });

  io.use(async (socket, next) => {
    try {
      const cookies = cookie.parse(socket.handshake.headers.cookie || "");
      const payload = jwt.verify(cookies.pulseworks_token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return next(new Error("Unauthorized"));
      socket.user = user;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const room = `user:${socket.user.id}`;
    socket.join(room);
    socket.emit("presence:initial", [...connectedUsers.keys()]);
    const activeConnections = connectedUsers.get(socket.user.id) || 0;
    connectedUsers.set(socket.user.id, activeConnections + 1);
    if (activeConnections === 0) io.emit("presence:update", { userId: socket.user.id, online: true });

    socket.on("message:send", async (input, acknowledge) => {
      try {
        const recipientId = String(input?.recipientId || "");
        const body = String(input?.body || "").trim();
        if (!/^[a-f\d]{24}$/i.test(recipientId) || body.length < 1 || body.length > 2000) {
          return acknowledge?.({ error: "Choose a recipient and enter a message of up to 2000 characters." });
        }
        const recipient = await User.findOne({ _id: recipientId, isActive: true });
        if (!recipient || recipient.id === socket.user.id) return acknowledge?.({ error: "That recipient is unavailable." });
        const message = await Message.create({ sender: socket.user.id, recipient: recipient.id, body });
        const result = await message.populate("sender recipient", "name email role");
        const payload = result.toJSON();
        io.to(`user:${recipient.id}`).emit("message:new", payload);
        socket.emit("message:new", payload);
        acknowledge?.({ message: payload });
      } catch (error) {
        logger.error("Socket message failed", { error: error.message, userId: socket.user.id });
        acknowledge?.({ error: "Message could not be sent." });
      }
    });

    socket.on("disconnect", () => {
      const remainingConnections = (connectedUsers.get(socket.user.id) || 1) - 1;
      if (remainingConnections > 0) {
        connectedUsers.set(socket.user.id, remainingConnections);
      } else {
        connectedUsers.delete(socket.user.id);
        io.emit("presence:update", { userId: socket.user.id, online: false });
      }
    });
  });
  return io;
}
