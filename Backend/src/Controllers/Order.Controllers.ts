import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { sendOrderEmail } from "../Utils/Nodemailer";

const prisma = new PrismaClient();

 
export const placeOrder = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;

    const cartItems = await prisma.cart.findMany({
      where: { userId },
      include: { product: true },
    });


    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true , email : true  },
    });

    if (!cartItems.length) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    const total = cartItems.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    );

    const order = await prisma.order.create({
      data: {
        userId,
        total,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

   
    await prisma.cart.deleteMany({ where: { userId } });

    // Send order confirmation email
    await sendOrderEmail({
        name : user?.name!,
        email : user?.email!,
        orderId: order.id,
        items: order.items.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          price: item.price,
        })),
        total,
    })
   
    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

 
export const getOrders = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: orders,
    });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

 
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: { items: { include: { product: true } } },
    });

    if (!order || order.userId !== userId) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: order,
    });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
