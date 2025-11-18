import { UserRole } from "../user.types";

export interface UserCreateResponseDto {
	id: string;
	name: string;
	email: string;
	phone?: string | undefined;
	role: UserRole;
}
