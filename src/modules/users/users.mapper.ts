// src/modules/users/users.mapper.ts
import { user } from "@/db/schema";
import { UserCreateResponseDto } from "./dto/user.response.dto";
import { UserRole } from "./user.types";
import { UserCreateRequestDto } from "./dto/user.request.dto";

export class UsersMapper {
	static generateUserGeneralResponse(
		record: typeof user.$inferSelect
	): UserCreateResponseDto {
		return {
			id: record.id,
			name: record.name,
			email: record.email,
			phone: record.phone || undefined,
			role: record.role as UserRole,
		};
	}
	static toCreateUserDto(body: any): UserCreateRequestDto {
		return {
			name: body.name,
			email: body.email,
			phone: body.phone,
			password: body.password,
			role: body.role as UserRole,
		};
	}
}
