import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
 

const prisma = new PrismaClient();

 
export const getCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const cartItems = await prisma.cart.findMany({
      where: { userId },
      include: { product: true },
    });

    res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      data: cartItems,
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

 
export const addToCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const { productId, quantity } = req.body;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const existing = await prisma.cart.findFirst({ where: { userId, productId } });

    let cartItem;
    if (existing) {
      cartItem = await prisma.cart.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
    } else {
      cartItem = await prisma.cart.create({
        data: { userId, productId, quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: "Item added to cart",
      data: cartItem,
    });
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

 
export const updateCartItem = async (req:Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const { id } = req.params;
    const { quantity } = req.body;

    const existing = await prisma.cart.findUnique({ where: { id: Number(id) } });
    if (!existing || existing.userId !== userId) {
      return res.status(404)
      .json({ success: false, message: "Cart item not found" });
    }

    const updated = await prisma.cart.update({
      where: { id: Number(id) },
      data: { quantity },
    });

    res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Error updating cart:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

 
export const removeCartItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id!;
    const { id } = req.params;

    const existing = await prisma.cart.findUnique({ where: { id: Number(id) } });
    if (!existing || existing.userId !== userId) {
      return res.status(404).json({
         success: false,
         message: "Cart item not found" });
    }

    await prisma.cart.delete({ where: { id: Number(id) } });
    res.status(200).json({
         success: true, 
        message: "Item removed from cart" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ 
        success: false,
         message: "Server error" });
  }
};
