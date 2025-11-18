export enum UserRole {
	ADMIN = "admin",
	USER = "user",
}
import { user } from "@/db/schema";
export type User = typeof user.$inferSelect;
