import { Router } from "express";
import { z } from "zod";
import { register, login, logout, me } from "../controllers/authController.js";
import { listUsers, listTeam, getUser, updateUser } from "../controllers/userController.js";
import { listTasks, getTask, createTask, updateTask, deleteTask, dashboard, uploadAttachment, summarizeTask, taskInputSchema } from "../controllers/taskController.js";
import { listNotifications, markNotificationRead, messageHistory } from "../controllers/collaborationController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter, aiLimiter } from "../middleware/limits.js";
import { upload } from "../middleware/upload.js";

const router = Router();
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128)
}).strict();
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
}).strict();
const updateUserSchema = z.object({
  role: z.enum(["admin", "member"]).optional(),
  isActive: z.boolean().optional()
}).strict();

router.post("/auth/register", authLimiter, validate(registerSchema), register);
router.post("/auth/login", authLimiter, validate(loginSchema), login);
router.use(requireAuth);
router.post("/auth/logout", logout);
router.get("/auth/me", me);

router.get("/dashboard", dashboard);
router.get("/tasks", listTasks);
router.post("/tasks", validate(taskInputSchema), createTask);
router.get("/tasks/:id", getTask);
router.patch("/tasks/:id", validate(taskInputSchema.partial()), updateTask);
router.delete("/tasks/:id", requireRole("admin"), deleteTask);
router.post("/tasks/:id/attachment", upload.single("file"), uploadAttachment);
router.post("/tasks/:id/summary", aiLimiter, summarizeTask);

router.get("/users", requireRole("admin"), listUsers);
router.get("/team", listTeam);
router.get("/users/:id", requireRole("admin"), getUser);
router.patch("/users/:id", requireRole("admin"), validate(updateUserSchema), updateUser);

router.get("/notifications", listNotifications);
router.patch("/notifications/:id/read", markNotificationRead);
router.get("/messages/:userId", messageHistory);

export default router;
