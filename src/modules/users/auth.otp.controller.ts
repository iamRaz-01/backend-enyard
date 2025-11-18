import { Request, Response } from "express";
import SMSService from "@/services/smsService";
import { UsersDAO } from "./users.dao";
import { config } from "@/config";

export class OtpController {
	/**
	 * POST /api/auth/request-otp
	 * Protected route: requires authenticateFirebaseToken
	 * Sends a verification OTP to the user's phone and persists it with expiry
	 */
	static async requestOtp(req: Request, res: Response): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({ success: false, message: "Unauthorized" });
				return;
			}

			const phone = req.user.phone || req.body.phone;
			if (!phone) {
				res
					.status(400)
					.json({ success: false, message: "Phone number required" });
				return;
			}
			console.log("Requesting OTP for phone number:", phone);

			const expiryMinutes = parseInt(req.body.expiryMinutes || "10", 10);

			const result = await SMSService.sendVerificationOtp(phone, expiryMinutes);

			if (!result.success) {
				res.status(500).json({
					success: false,
					message: "Failed to send OTP",
					error: result.error,
				});
				return;
			}

			const otp = result.otp ?? null;
			const otpExpiry = otp
				? new Date(Date.now() + expiryMinutes * 60 * 1000)
				: null;

			try {
				await UsersDAO.updateUser(req.user.id, {
					phone,
					verificationOtp: otp,
					passwordResetExpires: otpExpiry,
				});
			} catch (dbError) {
				console.error("DB update failed:", dbError);
				res.status(500).json({
					success: false,
					message: "Failed to update user OTP",
					error: String(dbError),
				});
				return;
			}

			const responseBody: any = { success: true, message: "OTP sent" };
			if (!config.twilio.enabled && otp) {
				responseBody.otp = otp;
			}

			res.status(200).json(responseBody);
			return;
		} catch (error: any) {
			console.error("Unexpected error:", error);

			res.status(500).json({
				success: false,
				message: "Request OTP failed",
				error: error.message || String(error),
			});
			return;
		}
	}

	/**
	 * POST /api/auth/verify-otp
	 * Protected route: requires authenticateFirebaseToken
	 * Verifies OTP and marks user as verified
	 */
	static async verifyOtp(req: Request, res: Response): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({ success: false, message: "Unauthorized" });
				return;
			}

			const { otp } = req.body;
			if (!otp) {
				res.status(400).json({ success: false, message: "OTP is required" });
				return;
			}

			const storedOtp = req.user.verificationOtp as string | null;
			const expiresAt = req.user.passwordResetExpires as Date | null;

			if (!storedOtp || !expiresAt) {
				res
					.status(400)
					.json({ success: false, message: "No OTP requested or OTP expired" });
				return;
			}

			if (new Date() > new Date(expiresAt)) {
				res.status(400).json({ success: false, message: "OTP expired" });
				return;
			}

			if (String(otp).trim() !== String(storedOtp).trim()) {
				res.status(400).json({ success: false, message: "Invalid OTP" });
				return;
			}

			// Mark user verified and clear OTP fields
			const updated = await UsersDAO.updateUser(req.user.id, {
				isVerified: true,
				verificationOtp: null,
				passwordResetExpires: null,
			});

			res.status(200).json({
				success: true,
				message: "Phone verified",
				data: { user: updated },
			});
		} catch (error: any) {
			const message = error instanceof Error ? error.message : String(error);
			res
				.status(500)
				.json({ success: false, message: "Verify OTP failed", error: message });
		}
	}
}

export default OtpController;
