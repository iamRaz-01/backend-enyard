import { Request, Response } from "express";
import { AuthService } from "@/services/authService";
import { logger } from "@/utils/logger";
import { CreateUserRequest } from "@/types";

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const userData: CreateUserRequest = req.body;
      const newUser = await AuthService.registerUser(userData);
      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: newUser,
      });
    } catch (error: any) {
      logger.error("Error registering user:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res
          .status(400)
          .json({ success: false, message: "Email and password are required" });
      }

      const result = await AuthService.loginUser(email, password);
      if (!result) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid credentials" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Login successful", data: result });
    } catch (error: any) {
      logger.error("Error logging in:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  static async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      if (!email) {
        return res
          .status(400)
          .json({ success: false, message: "Email is required" });
      }
      const resetToken = await AuthService.requestPasswordReset(email);
      // In a real app, you would email this token to the user
      return res.status(200).json({
        success: true,
        message: "Password reset email sent",
        data: { resetToken },
      });
    } catch (error: any) {
      logger.error("Error sending password reset email:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  static async resetPassword(req: Request, res: Response) {
    try {
      const { token, password } = req.body;
      if (!token || !password) {
        return res
          .status(400)
          .json({ success: false, message: "Token and password are required" });
      }
      const success = await AuthService.resetPassword(token, password);
      if (!success) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid or expired token" });
      }
      return res
        .status(200)
        .json({ success: true, message: "Password has been reset" });
    } catch (error: any) {
      logger.error("Error resetting password:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
}
