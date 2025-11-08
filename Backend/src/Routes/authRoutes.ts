import express, { Router } from "express"
import { login,  signup, verifyOtp } from "../Controllers/Auth.Controller";

const authRouter = express.Router();



authRouter.post("/signup" , signup);
authRouter.post("/login" , login);
authRouter.post("/verify-otp/:email/:otp", verifyOtp);
 






export default authRouter;