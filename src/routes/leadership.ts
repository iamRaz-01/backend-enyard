import { Router } from "express";

import { UserRole } from "@/types";
import { requireRole } from "@/middleware/auth";
import leadershipController from "@/controllers/leadershipContrroller";

const router: Router = Router();

router.get("/all", leadershipController.getAllLeaderships);

router.use(requireRole(UserRole.ADMIN));

router.post("/", leadershipController.createLeadership);
router.put("/:id", leadershipController.updateLeadership);
router.delete("/:id", leadershipController.deleteLeadership);

export default router;
