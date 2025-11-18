import {
	pgTable,
	uuid,
	varchar,
	boolean,
	timestamp,
	integer,
	pgEnum,
} from "drizzle-orm/pg-core";

// -----------------------------
// ENUM DEFINITIONS
// -----------------------------
export const roleEnum = pgEnum("role_enum", ["admin", "user"]);

// -----------------------------
// USER TABLE
// -----------------------------
export const user = pgTable("users", {
	id: uuid("id").defaultRandom().primaryKey(),
	uid: varchar("uid", { length: 255 }).unique(), // Firebase UID
	name: varchar("name", { length: 50 }).notNull(),
	email: varchar("email", { length: 255 }).unique().notNull(),
	phone: varchar("phone", { length: 20 }).unique(), // Made optional for Firebase users
	password: varchar("password", { length: 255 }), // Optional for Firebase users
	role: roleEnum("role").default("user").notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	passwordResetToken: varchar("password_reset_token", { length: 255 }),
	passwordResetExpires: timestamp("password_reset_expires", {
		withTimezone: true,
	}),
	updatedAt: timestamp("updated_at").defaultNow(),
	isVerified: boolean("is_verified").default(false),
	verificationOtp: varchar("verification_OTP", { length: 255 }),
	lastLoginAt: timestamp("last_login_at"),
	loginAttempts: integer("login_attempts").default(0),
});
