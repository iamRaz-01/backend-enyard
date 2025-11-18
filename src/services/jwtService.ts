import jwt from "jsonwebtoken";
import { config } from "@/config";
import { User } from "@/types";

export class JwtService {
  static generateToken(user: User): string {
    const payload = {
      id: user.id,
      role: user.role,
    };
    // Ensure secret and expiresIn are strings to satisfy the sign method's signature
    const secret = config.jwt.secret as string;
    const expiresIn = Number(config.jwt.expiresIn);

    return jwt.sign(payload, secret, { expiresIn });
  }

  static verifyToken(token: string): any {
    const secret = config.jwt.secret as string;
    return jwt.verify(token, secret);
  }
}
