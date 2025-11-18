import { user } from "@/db/schema";

// Base user types from schema
export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;

// User role enum
export enum UserRole {
  ADMIN = "admin",
  USER = "user",
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
  role?: UserRole;
}

export interface UpdateUserRequest {
  firstName?: string;
  email?: string;
  lastName?: string;
  phone?: string;
  role?: UserRole;
  status?: string;
}

export interface UserFilters {
  role?: UserRole;
  status?: string;
  search?: string;
}

export interface UserSearchResponse {
  success: boolean;
  message: string;
  total: number;
  filters: UserFilters;
}

export interface UserCreateResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface UserUpdateResponse {
  success: boolean;
  message: string;
  data: User;
}

export interface UserDeleteResponse {
  success: boolean;
  message: string;
}

export interface UserErrorResponse {
  success: false;
  message: string;
  error: string;
}

export type UserResponse =
  | UserSearchResponse
  | UserCreateResponse
  | UserUpdateResponse
  | UserDeleteResponse
  | UserErrorResponse;
