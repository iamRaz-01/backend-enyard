import bcrypt from "bcrypt";
import { eq, and, or, ilike, sql } from "drizzle-orm";

import { db } from "@/db/client";
import { user } from "@/db/schema";
import {
	CreateUserRequest,
	UpdateUserRequest,
	User,
	UserFilters,
	UserRole,
} from "@/types";

export class UserService {
	static async getUserById(id: string): Promise<User | null> {
		const [foundUser] = await db.select().from(user).where(eq(user.id, id));
		return foundUser || null;
	}

	static async getUserByEmail(email: string): Promise<User | null> {
		const [foundUser] = await db
			.select()
			.from(user)
			.where(eq(user.email, email));
		return foundUser || null;
	}

	static async getUsers(
		filters: UserFilters,
		page: number = 1,
		limit: number = 10
	) {
		const whereClauses = [];
		if (filters.role) {
			whereClauses.push(eq(user.role, filters.role));
		}
		if (filters.search) {
			whereClauses.push(
				or(
					ilike(user.firstname, `%${filters.search}%`),
					ilike(user.lastname, `%${filters.search}%`),
					ilike(user.email, `%${filters.search}%`)
				)
			);
		}

		const usersQuery = db
			.select()
			.from(user)
			.where(and(...whereClauses))
			.limit(limit)
			.offset((page - 1) * limit);

		const totalQuery = db
			.select({ count: sql<number>`count(*)` })
			.from(user)
			.where(and(...whereClauses));

		const [users, totalResult] = await Promise.all([usersQuery, totalQuery]);

		if (!users || !totalResult[0]) {
			throw new Error("Failed to fetch users");
		}

		const total = totalResult[0].count;

		return { users, total, page, limit };
	}

	static async createUser(userData: CreateUserRequest): Promise<User> {
		const { email, password, firstName, lastName, phone, role } = userData;

		const hashedPassword = await bcrypt.hash(password, 10);
		// const verification_token =

		const newUser = {
			email,
			password: hashedPassword,
			firstname: firstName,
			lastname: lastName,
			phone,
			role: role || UserRole.USER,
		};

		const [createdUser] = await db.insert(user).values(newUser).returning();

		if (!createdUser) throw new Error("Failed to create user");

		return createdUser;
	}

	static async updateUser(
		id: string,
		userData: UpdateUserRequest
	): Promise<User | null> {
		const [updatedUser] = await db
			.update(user)
			.set(userData)
			.where(eq(user.id, id))
			.returning();
		return updatedUser || null;
	}

	static async deleteUser(id: string): Promise<boolean> {
		await db.delete(user).where(eq(user.id, id));
		return true;
	}
}
