import { Request, Response } from "express";

import { logger } from "@/utils/logger";
import { NewNotification } from "@/types";
import { NotificationService } from "@/services/notificationService";

export const getAllNotifications = async (_req: Request, res: Response) => {
  try {
    const notifications = await NotificationService.getAllNotifications();
    res.json({ success: true, data: notifications });
  } catch (error: any) {
    logger.error("Error fetching notifications:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching notifications",
      error: error.message,
    });
  }
};

export const getNotificationById = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid notification ID",
    });
    return;
  }

  try {
    const notification = await NotificationService.getNotificationById(id);
    if (notification) {
      res.json({ success: true, data: notification });
    } else {
      res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }
  } catch (error: any) {
    logger.error("Error fetching notification:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching notification",
      error: error.message,
    });
  }
};

export const createNotification = async (req: Request, res: Response) => {
  try {
    const newNotification = await NotificationService.createNotification(
      req.body as NewNotification,
    );
    res.status(201).json({
      success: true,
      data: newNotification,
      message: "Notification created successfully",
    });
  } catch (error: any) {
    logger.error("Error creating notification:", error);
    res.status(500).json({
      success: false,
      message: "Error creating notification",
      error: error.message,
    });
  }
};

export const deleteNotification = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid notification ID",
    });
    return;
  }

  try {
    const deletedNotification =
      await NotificationService.deleteNotificationById(id);
    if (deletedNotification) {
      res.json({
        success: true,
        message: "Notification deleted successfully",
      });
    } else {
      res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }
  } catch (error: any) {
    logger.error("Error deleting notification:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting notification",
      error: error.message,
    });
  }
};
