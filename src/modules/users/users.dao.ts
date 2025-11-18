// src/modules/users/users.dao.ts

import { db } from "@/db/client";
import { user } from "@/db/schema";
import { eq, InferInsertModel } from "drizzle-orm";

export class UsersDAO {
	// Get user by Firebase UID
	static async getUserByUid(uid: string) {
		const result = await db.select().from(user).where(eq(user.uid, uid));
		return result[0] || null;
	}

	// Get user by ID
	static async getUserById(id: string) {
		const result = await db.select().from(user).where(eq(user.id, id));
		return result[0] || null;
	}

	// Check if user exists by EMAIL only — returns boolean
	static async isUserExistsByEmail(email: string) {
		const result = await db.select().from(user).where(eq(user.email, email));
		return result.length > 0;
	}

	/**
	 * Creates a user in the database.
	 * Throws errors for any failure scenario.
	 */
	static async createUser(data: InferInsertModel<typeof user>) {
		try {
			const inserted = await db.insert(user).values(data).returning();

			if (!inserted || !inserted[0]) {
				throw new Error("Database insertion returned no records.");
			}

			return inserted[0];
		} catch (err: any) {
			// PostgreSQL unique constraint error
			if (err.code === "23505") {
				throw new Error("Email, phone, or UID already exists.");
			}

			// Any other DB layer issue
			throw new Error(`Database error during user creation: ${err.message}`);
		}
	}

	/**
	 * Updates a user record
	 */
	static async updateUser(
		id: string,
		data: Partial<InferInsertModel<typeof user>>
	) {
		try {
			const updated = await db
				.update(user)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(user.id, id))
				.returning();

			if (!updated || !updated[0]) {
				throw new Error("User not found for update.");
			}

			return updated[0];
		} catch (err: any) {
			throw new Error(`Database error during user update: ${err.message}`);
		}
	}
}
