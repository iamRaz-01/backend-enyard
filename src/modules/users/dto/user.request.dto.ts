import { UserRole } from "../user.types";

export interface UserCreateRequestDto {
	name: string;
	email: string;
	phone: string;
	password: string;
	role: UserRole;
}
