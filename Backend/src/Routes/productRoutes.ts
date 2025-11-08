import express from "express"

const productRouter = express.Router();
import { authMiddleware } from "../Middleware/authMiddleware";
import { getAllProducts } from "../Controllers/Product.controller";


productRouter.get("/" , getAllProducts)
productRouter.get("/:id" , getAllProducts)


export default productRouter;