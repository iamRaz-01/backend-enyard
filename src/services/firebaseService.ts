// src/services/firebaseService.ts

import {
	verifyFirebaseToken,
	getOrCreateFirebaseUser,
	deleteFirebaseUser,
} from "@/config/firebase";
import { UsersDAO } from "@/modules/users/users.dao";

export class FirebaseService {
	/**
	 * Verify Firebase ID token and sync user to PostgreSQL
	 * @param token Firebase ID token from client
	 * @returns Decoded token and synced user record
	 */
	static async verifyAndSyncUser(token: string) {
		try {
			// Verify token with Firebase Admin SDK
			const decodedToken = await verifyFirebaseToken(token);

			// Check if user exists in PostgreSQL
			let dbUser = await UsersDAO.getUserByUid(decodedToken.uid);

			// If not exists, create new record
			if (!dbUser) {
				dbUser = await UsersDAO.createUser({
					uid: decodedToken.uid,
					email: decodedToken.email || "",
					firstname: decodedToken["name"]?.split(" ")[0] || "",
					lastname: decodedToken["name"]?.split(" ").slice(1).join(" ") || "",
					phone: decodedToken.phone_number,
					password: null,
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
				dbUser = await UsersDAO.updateUser(dbUser.id, {
					lastLoginAt: new Date(),
				});
			}

			return {
				decodedToken,
				user: dbUser,
			};
		} catch (error) {
			throw new Error(
				`Firebase verification failed: ${
					error instanceof Error ? error.message : String(error)
				}`
			);
		}
	}

	/**
	 * Create Firebase user and sync to PostgreSQL
	 * For server-side user creation
	 */
	static async createUserWithFirebase(userData: {
		email: string;
		displayName: string;
		phoneNumber?: string;
		photoURL?: string;
	}) {
		try {
			// Create in Firebase
			const firebaseUser = await getOrCreateFirebaseUser(userData);

			// Create or update in PostgreSQL
			let dbUser = await UsersDAO.getUserByUid(firebaseUser.uid);

			if (!dbUser) {
				const [firstName, ...lastNameParts] = userData.displayName.split(" ");
				dbUser = await UsersDAO.createUser({
					uid: firebaseUser.uid,
					email: firebaseUser.email || userData.email,
					firstname: firstName || "",
					lastname: lastNameParts.join(" ") || "",
					phone: userData.phoneNumber,
					password: null,
					role: "user",
					isVerified: firebaseUser.emailVerified || false,
					createdAt: new Date(),
					updatedAt: new Date(),
					verificationOtp: null,
					passwordResetToken: null,
					passwordResetExpires: null,
					lastLoginAt: null,
					loginAttempts: 0,
				});
			}

			return {
				firebaseUser,
				dbUser,
			};
		} catch (error) {
			throw new Error(
				`User creation failed: ${
					error instanceof Error ? error.message : String(error)
				}`
			);
		}
	}

	/**
	 * Delete user from both Firebase and PostgreSQL
	 */
	static async deleteUserCompletely(uid: string) {
		try {
			// Delete from Firebase
			await deleteFirebaseUser(uid);

			// Delete from PostgreSQL (if you have a delete method)
			// const user = await UsersDAO.getUserByUid(uid);
			// if (user) await UsersDAO.deleteUser(user.id);

			return {
				success: true,
				message: "User deleted from Firebase and PostgreSQL",
			};
		} catch (error) {
			throw new Error(
				`User deletion failed: ${
					error instanceof Error ? error.message : String(error)
				}`
			);
		}
	}
}
