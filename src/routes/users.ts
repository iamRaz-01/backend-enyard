import { Router } from "express";
import { FirebaseAuthController } from "@/modules/users/auth.firebase.controller";
import { authenticateFirebaseToken } from "@/middleware/firebaseAuth";

const router: Router = Router();

// User endpoints
router.get("/me", authenticateFirebaseToken, FirebaseAuthController.getProfile);

export default router;
