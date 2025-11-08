
import express from "express";
import { authMiddleware } from "../Middleware/authMiddleware";
import { seedStaticData } from "../seed";

const seedRouter = express.Router();



seedRouter.post("/" , authMiddleware , seedStaticData)

export default seedRouter;