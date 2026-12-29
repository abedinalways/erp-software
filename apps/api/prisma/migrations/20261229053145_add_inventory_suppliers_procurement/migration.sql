-- CreateEnum
CREATE TYPE "SupplierStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "PurchaseKind" AS ENUM ('RAW_MATERIAL', 'FINISHED_ITEM');

-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('PENDING', 'ORDERED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "StockDirection" AS ENUM ('IN', 'OUT');

-- CreateTable
CREATE TABLE "suppliers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contactPerson" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "leadTimeDays" INTEGER,
    "rating" INTEGER,
    "status" "SupplierStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_material_lots" (
    "id" TEXT NOT NULL,
    "rmCatalogueId" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'Natural',
    "dyeLot" TEXT NOT NULL DEFAULT 'STD',
    "uom" TEXT NOT NULL DEFAULT 'kg',
    "quantityOnHand" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "raw_material_lots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finished_goods_stocks" (
    "id" TEXT NOT NULL,
    "itemCatalogueId" TEXT,
    "itemName" TEXT NOT NULL,
    "color" TEXT,
    "measurement" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'pcs',
    "quantityOnHand" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "finished_goods_stocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" TEXT NOT NULL,
    "rmLotId" TEXT,
    "direction" "StockDirection" NOT NULL,
    "quantity" DECIMAL(14,4) NOT NULL,
    "reason" TEXT,
    "referenceCode" TEXT,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wastage_entries" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "color" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'kg',
    "quantityAvailable" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "note" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wastage_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wastage_sales" (
    "id" TEXT NOT NULL,
    "wastageId" TEXT NOT NULL,
    "buyerName" TEXT NOT NULL,
    "quantitySold" DECIMAL(14,2) NOT NULL,
    "saleAmountBdt" DECIMAL(14,2) NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wastage_sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" TEXT NOT NULL,
    "poNumber" TEXT NOT NULL,
    "kind" "PurchaseKind" NOT NULL,
    "supplierId" TEXT NOT NULL,
    "currency" "CurrencyCode" NOT NULL DEFAULT 'BDT',
    "status" "PurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "expectedDate" TIMESTAMP(3),
    "totalAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_order_items" (
    "id" TEXT NOT NULL,
    "purchaseOrderId" TEXT NOT NULL,
    "rmCatalogueId" TEXT,
    "itemCatalogueId" TEXT,
    "itemName" TEXT NOT NULL,
    "color" TEXT,
    "dyeLot" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'kg',
    "quantityOrdered" DECIMAL(14,2) NOT NULL,
    "quantityReceived" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "unitPrice" DECIMAL(14,4) NOT NULL,
    "lineTotal" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goods_receipts" (
    "id" TEXT NOT NULL,
    "grnNumber" TEXT NOT NULL,
    "purchaseOrderId" TEXT NOT NULL,
    "receivedAmount" DECIMAL(14,2) NOT NULL,
    "currency" "CurrencyCode" NOT NULL DEFAULT 'BDT',
    "isBilled" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "receivedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "goods_receipts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "suppliers_status_deletedAt_idx" ON "suppliers"("status", "deletedAt");

-- CreateIndex
CREATE INDEX "raw_material_lots_rmCatalogueId_idx" ON "raw_material_lots"("rmCatalogueId");

-- CreateIndex
CREATE UNIQUE INDEX "raw_material_lots_rmCatalogueId_color_dyeLot_key" ON "raw_material_lots"("rmCatalogueId", "color", "dyeLot");

-- CreateIndex
CREATE INDEX "finished_goods_stocks_itemName_idx" ON "finished_goods_stocks"("itemName");

-- CreateIndex
CREATE INDEX "stock_movements_rmLotId_createdAt_idx" ON "stock_movements"("rmLotId", "createdAt");

-- CreateIndex
CREATE INDEX "wastage_sales_wastageId_idx" ON "wastage_sales"("wastageId");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_poNumber_key" ON "purchase_orders"("poNumber");

-- CreateIndex
CREATE INDEX "purchase_orders_supplierId_status_idx" ON "purchase_orders"("supplierId", "status");

-- CreateIndex
CREATE INDEX "purchase_orders_deletedAt_idx" ON "purchase_orders"("deletedAt");

-- CreateIndex
CREATE INDEX "purchase_order_items_purchaseOrderId_idx" ON "purchase_order_items"("purchaseOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "goods_receipts_grnNumber_key" ON "goods_receipts"("grnNumber");

-- CreateIndex
CREATE INDEX "goods_receipts_purchaseOrderId_isBilled_idx" ON "goods_receipts"("purchaseOrderId", "isBilled");

-- AddForeignKey
ALTER TABLE "raw_material_lots" ADD CONSTRAINT "raw_material_lots_rmCatalogueId_fkey" FOREIGN KEY ("rmCatalogueId") REFERENCES "raw_material_catalogues"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "finished_goods_stocks" ADD CONSTRAINT "finished_goods_stocks_itemCatalogueId_fkey" FOREIGN KEY ("itemCatalogueId") REFERENCES "item_catalogues"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_rmLotId_fkey" FOREIGN KEY ("rmLotId") REFERENCES "raw_material_lots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wastage_sales" ADD CONSTRAINT "wastage_sales_wastageId_fkey" FOREIGN KEY ("wastageId") REFERENCES "wastage_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_rmCatalogueId_fkey" FOREIGN KEY ("rmCatalogueId") REFERENCES "raw_material_catalogues"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_items" ADD CONSTRAINT "purchase_order_items_itemCatalogueId_fkey" FOREIGN KEY ("itemCatalogueId") REFERENCES "item_catalogues"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goods_receipts" ADD CONSTRAINT "goods_receipts_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
