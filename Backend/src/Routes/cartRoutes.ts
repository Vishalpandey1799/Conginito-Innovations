import express from "express";
import { authMiddleware } from "../Middleware/authMiddleware";
import { addToCart, getCart, removeCartItem, updateCartItem } from "../Controllers/Cart.Controller";

const cartRouter = express.Router();


cartRouter.post("/" , authMiddleware , addToCart)
cartRouter.get("/" , authMiddleware , getCart)
cartRouter.patch("/:id" , authMiddleware , updateCartItem)
cartRouter.delete("/:id" , authMiddleware , removeCartItem)
 

export default cartRouter;
