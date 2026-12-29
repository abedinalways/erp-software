-- CreateEnum
CREATE TYPE "ProcessingStage" AS ENUM ('ORDER_RECEIVED', 'PURCHASE_PROCESSING', 'PRODUCTION_RUNNING', 'READY_FOR_DELIVERY', 'DELIVERED', 'ISSUE_AFTER_DELIVERY');

-- AlterTable
ALTER TABLE "sales_order_items" ADD COLUMN     "hsCode" TEXT,
ADD COLUMN     "processingStage" "ProcessingStage" NOT NULL DEFAULT 'ORDER_RECEIVED';

-- AlterTable
ALTER TABLE "sales_orders" ADD COLUMN     "buyingHouseId" TEXT;

-- CreateTable
CREATE TABLE "buying_houses" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Bangladesh',
    "contactPerson" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "status" "CompanyStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "buying_houses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "buying_houses_status_deletedAt_idx" ON "buying_houses"("status", "deletedAt");

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_buyingHouseId_fkey" FOREIGN KEY ("buyingHouseId") REFERENCES "buying_houses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
