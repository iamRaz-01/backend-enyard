// src/modules/users/users.controller.ts

import { Request, Response } from "express";
import { AuthService } from "./auth.user.service";
import { UsersMapper } from "./users.mapper";

export class AuthController {
	static async register(req: Request, res: Response) {
		try {
			// Payload from HTTP body
			const payload = UsersMapper.toCreateUserDto(req.body);

			// Call service layer
			const result = await AuthService.createUser(payload);

			// Success response
			return res.status(201).json({
				success: true,
				message: "User created successfully.",
				data: result,
			});
		} catch (err: any) {
			// Error response
			return res.status(400).json({
				success: false,
				message: err.message || "Failed to create user.",
			});
		}
	}
}
