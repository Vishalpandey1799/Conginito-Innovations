import express from "express";
import { authMiddleware } from "../Middleware/authMiddleware";
import { getOrderById, getOrders, placeOrder } from "../Controllers/Order.Controllers";
 

const orderRouter = express.Router();

 
orderRouter.use(authMiddleware);

 
orderRouter.post("/", placeOrder);

 
orderRouter.get("/", getOrders);

 
orderRouter.get("/:id", getOrderById);

export default orderRouter;
