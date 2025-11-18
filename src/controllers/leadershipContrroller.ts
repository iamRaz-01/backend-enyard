import leadershipService from "@/services/leadershipService";
import { NewLeadership } from "@/types";
import { Request, Response } from "express";

class LeadershipController {
  async getAllLeaderships(_: Request, res: Response) {
    try {
      const leadershipsList = await leadershipService.getAllLeaderships();
      res.json({
        success: true,
        data: leadershipsList,
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }

  async createLeadership(req: Request<NewLeadership>, res: Response) {
    try {
      const { fullName, role, order, image, description } = req.body;

      if (!fullName || !role || !order || !image || !description) {
        res.status(400).json({
          success: false,
          message: "Missing required fields",
        });
        return;
      }

      const newLeadership = await leadershipService.createLeadership({
        fullName,
        role,
        order,
        image,
        description,
      });

      res.json({
        success: true,
        data: newLeadership,
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }

  async updateLeadership(
    req: Request<{ id: string }, NewLeadership>,
    res: Response,
  ) {
    try {
      const { id } = req.params;
      const { fullName, role, order, image, description } = req.body;

      if (!fullName || !role || !order || !image || !description) {
        res.status(400).json({
          success: false,
          message: "Missing required fields",
        });
        return;
      }

      const updatedLeadership = await leadershipService.updateLeadership(id, {
        fullName,
        role,
        order,
        image,
        description,
      });

      res.json({
        success: true,
        data: updatedLeadership,
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }

  async deleteLeadership(req: Request<{ id: string }>, res: Response) {
    try {
      const { id } = req.params;

      await leadershipService.deleteLeadership(id);

      res.json({
        success: true,
        message: "Leadership deleted successfully",
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }
}

const leadershipController = new LeadershipController();
export default leadershipController;
