import { Router } from "express";
import { requireRole } from "@/middleware/auth";
import {
  createNotification,
  deleteNotification,
  getAllNotifications,
  getNotificationById,
} from "@/controllers/notificationController";
import { UserRole } from "@/types";

const router: Router = Router();

router.post("/", createNotification);

router.use(requireRole(UserRole.ADMIN));

router.get("/", getAllNotifications);
router.get("/:id", getNotificationById);
router.delete("/:id", deleteNotification);

export default router;
