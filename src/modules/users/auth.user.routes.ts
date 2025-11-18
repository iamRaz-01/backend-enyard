import { Router } from "express";
import { FirebaseAuthController } from "./auth.firebase.controller";
import OtpController from "./auth.otp.controller";
import { authenticateFirebaseToken } from "@/middleware/firebaseAuth";

const router: Router = Router();

// Firebase auth routes
router.get("/me", authenticateFirebaseToken, FirebaseAuthController.getMe);
router.get(
	"/profile",
	authenticateFirebaseToken,
	FirebaseAuthController.getProfile
);
router.post(
	"/register-firebase",
	authenticateFirebaseToken,
	FirebaseAuthController.registerWithFirebase
);
router.post(
	"/logout",
	authenticateFirebaseToken,
	FirebaseAuthController.logout
);

// OTP endpoints
router.post(
	"/request-otp",
	authenticateFirebaseToken,
	OtpController.requestOtp
);
router.post("/verify-otp", authenticateFirebaseToken, OtpController.verifyOtp);

export default router;
