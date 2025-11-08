import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
import { decodeToken } from "../Utils/helper";
import { Request, Response, NextFunction } from "express";

 
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
  };
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user_token = req.cookies.user_token;
    if (!user_token) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const payload = decodeToken(user_token)
    const email = payload.email;

    if (!email) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

  
    req.user = { id: user.id, email: user.email, name: user.name! };

    next();  
  } catch (error) {
    console.error("Something went wrong in authMiddleware", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};
