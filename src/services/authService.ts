import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { randomBytes } from "crypto";

import { db } from "@/db/client";
import { user } from "@/db/schema";
import { CreateUserRequest, User } from "@/types";

import { JwtService } from "./jwtService";
import { UserService } from "./userService";

export class AuthService {
	static async registerUser(userData: CreateUserRequest) {
		return UserService.createUser(userData);
	}

	static async loginUser(
		email: string,
		pass: string
	): Promise<{ user: User; token: string } | null> {
		const [foundUser] = await db
			.select()
			.from(user)
			.where(eq(user.email, email));

		if (!foundUser) {
			return null;
		}

		if (!foundUser.password) {
			return null;
		}

		const passwordMatch = await bcrypt.compare(pass, foundUser.password);

		if (!passwordMatch) {
			return null;
		}

		const token = JwtService.generateToken(foundUser);
		return { user: foundUser, token };
	}

	static async requestPasswordReset(email: string): Promise<string | null> {
		const [foundUser] = await db
			.select()
			.from(user)
			.where(eq(user.email, email));
		if (!foundUser) {
			return null;
		}

		const resetToken = randomBytes(32).toString("hex");
		const resetTokenHash = await bcrypt.hash(resetToken, 10);
		const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

		await db
			.update(user)
			.set({
				passwordResetToken: resetTokenHash,
				passwordResetExpires: resetTokenExpires,
			})
			.where(eq(user.id, foundUser.id));

		// In a real app, you would email this token to the user
		return resetToken;
	}

	static async resetPassword(token: string, pass: string): Promise<boolean> {
		const resetTokenHash = await bcrypt.hash(token, 10);

		const [foundUser] = await db
			.select()
			.from(user)
			.where(eq(user.passwordResetToken, resetTokenHash));

		if (
			!foundUser ||
			!foundUser.passwordResetExpires ||
			foundUser.passwordResetExpires < new Date()
		) {
			return false;
		}

		const hashedPassword = await bcrypt.hash(pass, 10);

		await db
			.update(user)
			.set({
				password: hashedPassword,
				passwordResetToken: null,
				passwordResetExpires: null,
			})
			.where(eq(user.id, foundUser.id));

		return true;
	}
}
