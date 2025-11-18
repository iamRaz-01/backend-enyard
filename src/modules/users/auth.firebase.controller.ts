// src/modules/users/auth.firebase.controller.ts

import { Request, Response } from "express";
import { UsersMapper } from "./users.mapper";

export class FirebaseAuthController {
	/**
	 * GET /api/users/me
	 * Returns authenticated user profile from PostgreSQL
	 * Requires valid Firebase ID token
	 */
	static async getProfile(req: Request, res: Response): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					message: "Unauthorized",
					error: "User not authenticated",
				});
				return;
			}

			const response = UsersMapper.generateUserGeneralResponse(req.user);

			res.status(200).json({
				success: true,
				message: "User profile retrieved",
				data: response,
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : "Unknown error";
			res.status(500).json({
				success: false,
				message: "Failed to retrieve user profile",
				error: message,
			});
		}
	}

	/**
	 * GET /api/auth/me
	 * Returns authenticated user profile with Firebase token info
	 * Requires valid Firebase ID token
	 */
	static async getMe(req: Request, res: Response): Promise<void> {
		try {
			if (!req.user || !req.firebaseUser) {
				res.status(401).json({
					success: false,
					message: "Unauthorized",
					error: "User not authenticated",
				});
				return;
			}

			const userResponse = UsersMapper.generateUserGeneralResponse(req.user);

			res.status(200).json({
				success: true,
				message: "User profile retrieved",
				data: {
					...userResponse,
					firebaseUid: req.firebaseUser.uid,
					emailVerified: req.firebaseUser.email_verified,
				},
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : "Unknown error";
			res.status(500).json({
				success: false,
				message: "Failed to retrieve user profile",
				error: message,
			});
		}
	}

	/**
	 * POST /api/auth/register-firebase
	 * Marks user as verified after Firebase authentication
	 * Requires valid Firebase ID token
	 */
	static async registerWithFirebase(
		req: Request,
		res: Response
	): Promise<void> {
		try {
			if (!req.firebaseUser) {
				res.status(401).json({
					success: false,
					message: "Unauthorized",
					error: "Firebase authentication required",
				});
				return;
			}

			// User should already exist from middleware (created/synced by authenticateFirebaseToken)
			if (!req.user) {
				res.status(500).json({
					success: false,
					message: "User sync failed",
					error: "User record not found in database",
				});
				return;
			}

			// Mark user as verified
			const updatedUser = await (
				await import("@/modules/users/users.dao")
			).UsersDAO.updateUser(req.user.id, {
				isVerified: true,
			});

			const response = (
				await import("./users.mapper")
			).UsersMapper.generateUserGeneralResponse(updatedUser);

			res.status(200).json({
				success: true,
				message: "User verified successfully",
				data: response,
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : "Unknown error";
			res.status(500).json({
				success: false,
				message: "Failed to register user",
				error: message,
			});
		}
	}

	/**
	 * POST /api/auth/logout
	 * Client-side logout (token blacklisting would need additional implementation)
	 */
	static async logout(req: Request, res: Response): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					message: "Unauthorized",
					error: "User not authenticated",
				});
				return;
			}

			// TODO: Implement token blacklisting if needed
			// For now, simply return success - frontend should discard token

			res.status(200).json({
				success: true,
				message: "Logged out successfully",
				data: null,
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : "Unknown error";
			res.status(500).json({
				success: false,
				message: "Logout failed",
				error: message,
			});
		}
	}
}
