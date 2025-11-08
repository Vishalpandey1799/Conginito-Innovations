import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
import { UserSchema, hashPassword, comparePassword, generateUserToken, generateOTP } from "../Utils/helper";
import { sendVerificationEmail } from "../Utils/Nodemailer";

//Signup
export const signup = async (req: Request, res: Response) => {
  try {
    const result = UserSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues.map(e => e.message)
      });
    }

    const { email, password, name } = result.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ success: false, message: "Email already in use" });

    const hashedPassword = await hashPassword(password);
    const otp = generateOTP(6);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const user = await prisma.user.create({
      data: { email, name, password: hashedPassword, otp, otpExpiry }
    });

    console.log(`OTP for ${email}: ${otp}`);

    await sendVerificationEmail({
      name,
      email,
      otpLink: `http://localhost:3000/auth/verify-otp/${email}/${otp}`
    });

    return res.status(201).json({
      success: true,
      message: "User created. Verify OTP to activate account."
    });
  } catch (err: any) {
    console.error("Signup error:", err);
    return res.status(500).json({ success: false, message: "Something went wrong!" });
  }
};

//Verify OTP
interface VerifyOtpParams {
  email: string;
  otp: string;
}

export const verifyOtp = async (req: Request<VerifyOtpParams>, res: Response) => {
  try {
    const { email, otp } = req.params;

    if (!email || !otp) return res.status(400).json({ success: false, message: "Missing email or OTP" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.otp || !user.otpExpiry) return res.status(400).json({ success: false, message: "Invalid request" });

    if (user.otpExpiry < new Date()) return res.status(400).json({ success: false, message: "OTP expired" });
    if (user.otp !== otp) return res.status(400).json({ success: false, message: "Incorrect OTP" });

    await prisma.user.update({ where: { email }, data: { otp: null, otpExpiry: null } });

    const token = generateUserToken(email, process.env.JWT_SECRET!, res);

    return res.json({ success: true, message: "OTP verified successfully", token });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: "Something went wrong!" });
  }
};

//Login
type LoginRequest = { email: string; password: string; };

export const login = async (req: Request<LoginRequest>, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) return res.status(400).json({ success: false, message: "Invalid credentials" });

    // OTP logic
    if (user.otp) {
      const isExpired = !user.otpExpiry || user.otpExpiry < new Date();

      if (isExpired) {
       
        const newOtp = generateOTP(6);
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
        await prisma.user.update({ where: { email }, data: { otp: newOtp, otpExpiry } });

        await sendVerificationEmail({
          name: user.name!,
          email: user.email,
          otpLink: `http://localhost:3000/auth/verify-otp/${user.email!}/${newOtp}`
        });

        return res.status(400).json({
          success: false,
          message: "Your account is not verified. A new OTP has been sent to your email."
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Your account is not verified. Please check your email for the existing OTP."
        });
      }
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (!process.env.JWT_SECRET) return res.status(500).json({ success: false, message: "JWT secret not set" });

    const token = generateUserToken(email, process.env.JWT_SECRET, res);
    return res.json({ success: true, message: "Login successful", token });
  } catch (err: any) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Something went wrong!" });
  }
};

//Auth Check
// export const authCheck = async (req: Request, res: Response) => {
//   try {
//     const token = req.cookies.user_token;
//     if (!token) return res.status(401).json({ success: false, message: "Not authenticated" });

//     const payload = verifyUserToken<{ email: string }>(token, process.env.JWT_SECRET!);
//     if (!payload) return res.status(401).json({ success: false, message: "Invalid token" });

//     const user = await prisma.user.findUnique({ where: { email: payload.email } });
//     if (!user) return res.status(404).json({ success: false, message: "User not found" });

//     const { password: _, otp: __, otpExpiry: ___, ...userData } = user;
//     return res.json({ success: true, message: "Authenticated", data: userData });
//   } catch (err: any) {
//     return res.status(500).json({ success: false, message: "Something went wrong!" });
//   }
// };
