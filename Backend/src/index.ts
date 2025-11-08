import dotenv from "dotenv";
dotenv.config();

import express from "express";
import type { Request, Response } from "express";  
import cookieParser from "cookie-parser";
import cors from "cors"
import authRouter from "./Routes/authRoutes";
import path from "path";
import orderRouter from "./Routes/orderRoutse";
import cartRouter from "./Routes/cartRoutes";
import productRouter from "./Routes/productRoutes";
import seedRouter from "./Routes/seedRoutesMe";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin : process.env.ORIGIN,
  credentials : true
}))


app.use("/public", express.static(path.join(__dirname, "../public")));


app.use("/auth" , authRouter)
app.use("/order" , orderRouter)
app.use("/cart" , cartRouter)
app.use("/product" , productRouter)
app.use("/seed" , seedRouter
)

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});



app.listen(PORT, () => {
console.log(`✅ Server running on: http://localhost:${PORT}`);

});
