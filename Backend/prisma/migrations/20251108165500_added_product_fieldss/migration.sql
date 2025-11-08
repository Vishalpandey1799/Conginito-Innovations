/*
  Warnings:

  - Added the required column `owner` to the `Product` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "offerPrice" DOUBLE PRECISION,
ADD COLUMN     "owner" TEXT NOT NULL,
ADD COLUMN     "rating" DOUBLE PRECISION;
