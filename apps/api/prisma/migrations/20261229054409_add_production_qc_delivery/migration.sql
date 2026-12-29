-- CreateEnum
CREATE TYPE "ProductionStatus" AS ENUM ('QUEUED', 'IN_PRODUCTION', 'ON_HOLD', 'MATERIAL_SHORTAGE', 'PARTIAL_COMPLETED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('IN_TRANSIT', 'DELIVERED');

-- CreateTable
CREATE TABLE "production_orders" (
    "id" TEXT NOT NULL,
    "jobNumber" TEXT NOT NULL,
    "salesOrderItemId" TEXT,
    "itemName" TEXT NOT NULL,
    "color" TEXT,
    "measurement" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'yard',
    "department" TEXT NOT NULL,
    "machineName" TEXT,
    "targetQty" DECIMAL(14,2) NOT NULL,
    "goodQty" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "rejectedQty" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "status" "ProductionStatus" NOT NULL DEFAULT 'QUEUED',
    "targetDate" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "production_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "production_rm_consumptions" (
    "id" TEXT NOT NULL,
    "productionOrderId" TEXT NOT NULL,
    "rmLotId" TEXT NOT NULL,
    "quantity" DECIMAL(14,4) NOT NULL,
    "note" TEXT,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "production_rm_consumptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_challans" (
    "id" TEXT NOT NULL,
    "challanNumber" TEXT NOT NULL,
    "gatePassNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "vehicleNumber" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'IN_TRANSIT',
    "isBilled" BOOLEAN NOT NULL DEFAULT false,
    "dispatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "receivedAt" TIMESTAMP(3),
    "note" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "delivery_challans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_challan_items" (
    "id" TEXT NOT NULL,
    "challanId" TEXT NOT NULL,
    "salesOrderItemId" TEXT NOT NULL,
    "quantityDelivered" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "delivery_challan_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "production_orders_jobNumber_key" ON "production_orders"("jobNumber");

-- CreateIndex
CREATE INDEX "production_orders_status_department_idx" ON "production_orders"("status", "department");

-- CreateIndex
CREATE INDEX "production_orders_salesOrderItemId_idx" ON "production_orders"("salesOrderItemId");

-- CreateIndex
CREATE INDEX "production_rm_consumptions_productionOrderId_idx" ON "production_rm_consumptions"("productionOrderId");

-- CreateIndex
CREATE INDEX "production_rm_consumptions_rmLotId_idx" ON "production_rm_consumptions"("rmLotId");

-- CreateIndex
CREATE UNIQUE INDEX "delivery_challans_challanNumber_key" ON "delivery_challans"("challanNumber");

-- CreateIndex
CREATE UNIQUE INDEX "delivery_challans_gatePassNumber_key" ON "delivery_challans"("gatePassNumber");

-- CreateIndex
CREATE INDEX "delivery_challans_companyId_status_idx" ON "delivery_challans"("companyId", "status");

-- CreateIndex
CREATE INDEX "delivery_challans_isBilled_idx" ON "delivery_challans"("isBilled");

-- CreateIndex
CREATE INDEX "delivery_challan_items_challanId_idx" ON "delivery_challan_items"("challanId");

-- CreateIndex
CREATE INDEX "delivery_challan_items_salesOrderItemId_idx" ON "delivery_challan_items"("salesOrderItemId");

-- AddForeignKey
ALTER TABLE "production_orders" ADD CONSTRAINT "production_orders_salesOrderItemId_fkey" FOREIGN KEY ("salesOrderItemId") REFERENCES "sales_order_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_rm_consumptions" ADD CONSTRAINT "production_rm_consumptions_productionOrderId_fkey" FOREIGN KEY ("productionOrderId") REFERENCES "production_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "production_rm_consumptions" ADD CONSTRAINT "production_rm_consumptions_rmLotId_fkey" FOREIGN KEY ("rmLotId") REFERENCES "raw_material_lots"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_challans" ADD CONSTRAINT "delivery_challans_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_challan_items" ADD CONSTRAINT "delivery_challan_items_challanId_fkey" FOREIGN KEY ("challanId") REFERENCES "delivery_challans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_challan_items" ADD CONSTRAINT "delivery_challan_items_salesOrderItemId_fkey" FOREIGN KEY ("salesOrderItemId") REFERENCES "sales_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
