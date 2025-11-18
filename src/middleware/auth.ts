import { Request, Response, NextFunction } from "express";
import { JwtService } from "@/services/jwtService";
import { User, UserRole } from "@/types";
import { UserService } from "@/services/userService";

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * Middleware to authenticate requests using JWT
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Access token required",
        error: "No authorization token provided",
      });
      return;
    }

    const decoded = JwtService.verifyToken(token) as { id: string };
    const user = await UserService.getUserById(decoded.id);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        error: "User not found",
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      error: "Authentication failed",
    });
  }
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 */
export const optionalAuth = async (
  req: Request,
  _: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      const decoded = JwtService.verifyToken(token) as { id: string };
      const user = await UserService.getUserById(decoded.id);
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    console.error("Optional authentication error:", error);
    // Continue without authentication
    next();
  }
};

/**
 * Middleware to check if user has specific role (if you implement roles)
 */
export const requireRole = (role: UserRole) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
        error: "User not authenticated",
      });
      return;
    }
    const userData = await UserService.getUserById(req.user.id);

    if (!userData) {
      res.status(404).json({
        success: false,
        message: "User not found",
        error: "User not found",
      });
      return;
    }
    if (userData.role !== role) {
      res.status(403).json({
        success: false,
        message: "Forbidden",
        error: "User not authorized",
      });
      return;
    }

    next();
  };
};
