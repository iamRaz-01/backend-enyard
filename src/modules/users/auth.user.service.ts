import bcrypt from "bcrypt";
import { UsersDAO } from "./users.dao";
import { UsersMapper } from "./users.mapper";

import { UserCreateRequestDto } from "./dto/user.request.dto";
import { generateOTP } from "@/utils/otp.util";

const SALT_ROUNDS = 12;

export class AuthService {
	static async createUser(payload: UserCreateRequestDto) {
		try {
			const { name, email, phone, password, role } = payload;

			// -------------------------------------------------------------
			// 1. Check if user already exists (email OR phone)
			// -------------------------------------------------------------
			const userExists = await UsersDAO.isUserExistsByEmail(email);
			if (userExists) {
				throw new Error("User with this email or phone already exists.");
			}

			// -------------------------------------------------------------
			// 2. Salt & hash password
			// -------------------------------------------------------------
			let hashedPassword: string;

			try {
				const salt = await bcrypt.genSalt(SALT_ROUNDS);
				hashedPassword = await bcrypt.hash(password, salt);
			} catch {
				throw new Error("Password hashing failed.");
			}

			// -------------------------------------------------------------
			// 3. Generate verification OTP
			// -------------------------------------------------------------
			const verificationOtp = generateOTP();

			// -------------------------------------------------------------
			// 4. Created timestamp
			// -------------------------------------------------------------
			const createdAt = new Date();

			// -------------------------------------------------------------
			// 5. Insert user into DB (DAO handles errors)
			// -------------------------------------------------------------
			const createdUser = await UsersDAO.createUser({
				name,
				email,
				phone,
				password: hashedPassword,
				role,
				isVerified: false,
				verificationOtp,
				createdAt,
				updatedAt: createdAt,
				lastLoginAt: null,
				loginAttempts: 0,
			});

			// -------------------------------------------------------------
			// 6. Map to response DTO
			// -------------------------------------------------------------
			return UsersMapper.generateUserGeneralResponse(createdUser);
		} catch (err: any) {
			throw new Error(`CreateUserServiceError: ${err.message}`);
		}
	}
}
