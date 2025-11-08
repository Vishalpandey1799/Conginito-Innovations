import { Response } from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";

 
export const UserSchema = z.object({
 name : z.string().min(3, "Name must be at least 3 characters long"),
  email: z.string().email("Invalid email format!"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

 
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};
 
export const generateUserToken = (
  email: string,
  secret: string,
 
  res: Response
): string => {
  const token = jwt.sign({ email }, secret, { expiresIn : "1d" });

  res.cookie("user_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24,  
    sameSite: "lax",
  });

  return token;
};

export const verifyUserToken = <T = object>(token: string, secret: string): T | null => {
  try {
    return jwt.verify(token, secret) as T;
  } catch (err) {
    console.error("JWT verification failed:", err);
    return null;
  }
};

 
export const generateOTP = (length: number = 6): string => {
  const otp = crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length)).toString();
  return otp;
};

 

interface JwtPayload {
  email: string;
}

export const decodeToken = (token: string): JwtPayload => {
  return jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
};
