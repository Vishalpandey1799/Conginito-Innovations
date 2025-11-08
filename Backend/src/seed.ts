import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";

const prisma = new PrismaClient();

export const seedStaticData = async (req: Request, res: Response) => {
  try {
   

    const products = await prisma.product.createMany({
      data: [
        {
          name: "Fresh Organic Villa Farm Lemon 500gm Pack",
          description: "Delicious and juicy lemons directly sourced from organic farms.",
          price: 120.0,
          offerPrice: 99.0,
          imageUrl: "/images/product1.png",
          rating: 4.6,
          owner: "Vishal's farm",
          stock: 200,
          category: "Fruits",
          isOnSale: true,
          discountPercent: 18,
          isPopular: true,
        },
        {
          name: "Sweet Watermelon 5kg",
          description: "Crisp, sweet — ek baar khaye maza hi aa jaaye.",
          price: 180.0,
          offerPrice: 150.0,
          imageUrl: "/images/product2.png",
          rating: 4.8,
          owner: "Demo Farms",
          stock: 150,
          category: "Fruits",
          isDealOfTheDay: true,
          discountPercent: 16,
          isPopular: true,
        },
        {
          name: "Premium Hazelnuts",
          description: "Crunchy and protein-rich hazelnuts for healthy snacking.",
          price: 320.0,
          offerPrice: 280.0,
          imageUrl: "/images/hazelnut.jpg",
          rating: 4.7,
          owner: "Demo Farms",
          stock: 100,
          category: "Dry Fruits",
          isOnSale: true,
          discountPercent: 12,
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Products seeded successfully",
      data: products,
    });
  } catch (error) {
    console.error("❌ Error while seeding products:", error);
    res.status(500).json({ success: false, message: "Server error" });
  } finally {
    await prisma.$disconnect();
  }
};
