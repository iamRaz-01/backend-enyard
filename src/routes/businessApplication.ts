import { Router } from "express";
import { requireRole } from "@/middleware/auth";
import {
  createBusinessApplication,
  deleteBusinessApplication,
  getAllBusinessApplications,
  getBusinessApplicationById,
} from "@/controllers/businessApplicationController";
import { UserRole } from "@/types";

const router: Router = Router();

router.post("/", createBusinessApplication);

router.use(requireRole(UserRole.ADMIN));

router.get("/", getAllBusinessApplications);
router.get("/:id", getBusinessApplicationById);
router.delete("/:id", deleteBusinessApplication);

export default router;
