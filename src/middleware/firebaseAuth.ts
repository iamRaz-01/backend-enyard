import { Request, Response, NextFunction } from "express";
import { verifyFirebaseToken } from "@/config/firebase";
import { UsersDAO } from "@/modules/users/users.dao";
import { User } from "@/modules/users/user.types";
import admin from "firebase-admin";

// ========================================
// Type Augmentation
// ========================================

declare global {
	namespace Express {
		interface Request {
			firebaseUser?: admin.auth.DecodedIdToken;
			user?: User;
		}
	}
}

// ========================================
// Firebase Auth Middleware
// ========================================

/**
 * Middleware to authenticate requests using Firebase ID token
 * Verifies token → Syncs user to PostgreSQL → Injects req.firebaseUser and req.user
 */
export const authenticateFirebaseToken = async (
	req: Request,
	res: Response,
	next: NextFunction
): Promise<void> => {
	try {
		// 1. Extract Bearer token from Authorization header
		const authHeader = req.headers.authorization;
		const token = authHeader && authHeader.split(" ")[1];

		if (!token) {
			res.status(401).json({
				success: false,
				message: "Unauthorized",
				error: "No Bearer token provided",
			});
			return;
		}

		// 2. Verify Firebase token
		const decodedToken = await verifyFirebaseToken(token);

		// 3. Check if user exists in PostgreSQL
		let dbUser = await UsersDAO.getUserByUid(decodedToken.uid);

		// 4. If user doesn't exist in PostgreSQL, create a record
		if (!dbUser) {
			const fullName = (decodedToken["name"] as string | undefined) || "User";
			dbUser = await UsersDAO.createUser({
				uid: decodedToken.uid,
				name: fullName,
				email: decodedToken.email || "",
				phone: decodedToken.phone_number || null,
				password: "", // Firebase users don't have password in backend
				role: "user",
				isVerified: decodedToken.email_verified || false,
				createdAt: new Date(),
				updatedAt: new Date(),
				verificationOtp: null,
				passwordResetToken: null,
				passwordResetExpires: null,
				lastLoginAt: new Date(),
				loginAttempts: 0,
			});
		} else {
			// Update lastLoginAt
			await UsersDAO.updateUser(dbUser.id, {
				lastLoginAt: new Date(),
			});
			dbUser = { ...dbUser, lastLoginAt: new Date() };
		}

		// 5. Inject both Firebase decoded token and PostgreSQL user
		req.firebaseUser = decodedToken;
		req.user = dbUser;

		next();
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error("Firebase authentication error:", error);

		// Distinguish between Firebase errors and other errors
		const errorMessage =
			error instanceof Error ? error.message : "Authentication failed";

		const statusCode = errorMessage.includes("token")
			? 401
			: error instanceof Error && error.message.includes("revoked")
			? 401
			: 500;

		res.status(statusCode).json({
			success: false,
			message: "Unauthorized",
			error: errorMessage,
		});
	}
};

/**
 * Optional Firebase authentication middleware
 * Doesn't fail if token is missing or invalid, but populates req.user if valid token is provided
 */
export const optionalFirebaseAuth = async (
	req: Request,
	_: Response,
	next: NextFunction
): Promise<void> => {
	try {
		const authHeader = req.headers.authorization;
		const token = authHeader && authHeader.split(" ")[1];

		if (token) {
			try {
				const decodedToken = await verifyFirebaseToken(token);
				let dbUser = await UsersDAO.getUserByUid(decodedToken.uid);

				if (!dbUser) {
					const fullName =
						(decodedToken["name"] as string | undefined) || "User";
					dbUser = await UsersDAO.createUser({
						uid: decodedToken.uid,
						name: fullName,
						email: decodedToken.email || "",
						phone: decodedToken.phone_number || null,
						password: "",
						role: "user",
						isVerified: decodedToken.email_verified || false,
						createdAt: new Date(),
						updatedAt: new Date(),
						verificationOtp: null,
						passwordResetToken: null,
						passwordResetExpires: null,
						lastLoginAt: new Date(),
						loginAttempts: 0,
					});
				}

				req.firebaseUser = decodedToken;
				req.user = dbUser;
			} catch (error) {
				// Log but don't fail
				// eslint-disable-next-line no-console
				console.debug("Optional Firebase auth failed:", error);
			}
		}

		next();
	} catch (error) {
		// eslint-disable-next-line no-console
		console.error("Optional Firebase auth error:", error);
		next();
	}
};

/**
 * Require admin role
 */
export const requireAdmin = (
	req: Request,
	res: Response,
	next: NextFunction
): void => {
	if (!req.user) {
		res.status(401).json({
			success: false,
			message: "Unauthorized",
			error: "Authentication required",
		});
		return;
	}

	if (req.user.role !== "admin") {
		res.status(403).json({
			success: false,
			message: "Forbidden",
			error: "Admin role required",
		});
		return;
	}

	next();
};
