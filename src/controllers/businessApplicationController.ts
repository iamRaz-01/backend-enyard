import { Request, Response } from "express";
import { BusinessApplicationService } from "@/services/businessApplicationService";
import { NewBusinessApplication } from "@/types";
import { logger } from "@/utils/logger";

export const getAllBusinessApplications = async (
  _req: Request,
  res: Response,
) => {
  try {
    const applications =
      await BusinessApplicationService.getAllBusinessApplications();
    res.json({ success: true, data: applications });
  } catch (error: any) {
    logger.error("Error fetching business applications:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching business applications",
      error: error.message,
    });
  }
};

export const getBusinessApplicationById = async (
  req: Request,
  res: Response,
) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid business application ID",
    });
    return;
  }

  try {
    const application =
      await BusinessApplicationService.getBusinessApplicationById(id);
    if (application) {
      res.json({ success: true, data: application });
    } else {
      res
        .status(404)
        .json({ success: false, message: "Business application not found" });
    }
  } catch (error: any) {
    logger.error("Error fetching business application:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching business application",
      error: error.message,
    });
  }
};

export const createBusinessApplication = async (
  req: Request,
  res: Response,
) => {
  try {
    const newApplication =
      await BusinessApplicationService.createBusinessApplication(
        req.body as NewBusinessApplication,
      );
    res.status(201).json({
      success: true,
      data: newApplication,
      message: "Business application created successfully",
    });
  } catch (error: any) {
    logger.error("Error creating business application:", error);
    res.status(500).json({
      success: false,
      message: "Error creating business application",
      error: error.message,
    });
  }
};

export const deleteBusinessApplication = async (
  req: Request,
  res: Response,
) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid business application ID",
    });
    return;
  }

  try {
    const deletedApplication =
      await BusinessApplicationService.deleteBusinessApplicationById(id);
    if (deletedApplication) {
      res.json({
        success: true,
        message: "Business application deleted successfully",
      });
    } else {
      res
        .status(404)
        .json({ success: false, message: "Business application not found" });
    }
  } catch (error: any) {
    logger.error("Error deleting business application:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting business application",
      error: error.message,
    });
  }
};
