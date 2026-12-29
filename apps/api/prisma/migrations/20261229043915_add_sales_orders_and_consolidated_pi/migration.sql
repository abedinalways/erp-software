-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OrderPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateTable
CREATE TABLE "sales_orders" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contactId" TEXT,
    "poNumber" TEXT,
    "endBuyer" TEXT,
    "styleNumber" TEXT,
    "season" TEXT,
    "jobNumber" TEXT,
    "orderDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveryDate" TIMESTAMP(3),
    "priority" "OrderPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "OrderStatus" NOT NULL DEFAULT 'DRAFT',
    "totalAmountUsd" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "remarks" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "sales_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_order_items" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "itemCatalogueId" TEXT,
    "itemName" TEXT NOT NULL,
    "color" TEXT,
    "measurement" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'yard',
    "quantity" DECIMAL(14,2) NOT NULL,
    "rateUsd" DECIMAL(14,4) NOT NULL,
    "lineTotalUsd" DECIMAL(14,2) NOT NULL,
    "readyQty" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "deliveredQty" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "sizeBreakdown" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_status_histories" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "fromStatus" "OrderStatus",
    "toStatus" "OrderStatus" NOT NULL,
    "note" TEXT,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "proforma_invoices" (
    "id" TEXT NOT NULL,
    "piNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "piDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "piValueUsd" DECIMAL(14,2) NOT NULL,
    "hsCode" TEXT,
    "tolerancePercent" DECIMAL(5,2) NOT NULL DEFAULT 5,
    "ourBankName" TEXT NOT NULL,
    "ourBankSwift" TEXT,
    "ourBankAccountNo" TEXT,
    "advisingBank" TEXT NOT NULL,
    "offerValidity" TEXT NOT NULL,
    "packingTerms" TEXT NOT NULL DEFAULT 'Export Standard Packing.',
    "shipmentTerms" TEXT NOT NULL DEFAULT 'Within 7 Days After Receiving L/C.',
    "deliveryTerms" TEXT NOT NULL DEFAULT 'Our Factory Site To Buyer Warehouse.',
    "paymentTerms" TEXT NOT NULL,
    "documentsTerms" TEXT NOT NULL DEFAULT 'Beneficiary Delivery Challans Are Instruments Of Payment.',
    "otherTerms" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "proforma_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "proforma_invoice_orders" (
    "id" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "proforma_invoice_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sales_orders_orderNumber_key" ON "sales_orders"("orderNumber");

-- CreateIndex
CREATE INDEX "sales_orders_companyId_status_idx" ON "sales_orders"("companyId", "status");

-- CreateIndex
CREATE INDEX "sales_orders_createdById_status_idx" ON "sales_orders"("createdById", "status");

-- CreateIndex
CREATE INDEX "sales_orders_deletedAt_idx" ON "sales_orders"("deletedAt");

-- CreateIndex
CREATE INDEX "sales_order_items_orderId_idx" ON "sales_order_items"("orderId");

-- CreateIndex
CREATE INDEX "order_status_histories_orderId_createdAt_idx" ON "order_status_histories"("orderId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "proforma_invoices_piNumber_key" ON "proforma_invoices"("piNumber");

-- CreateIndex
CREATE INDEX "proforma_invoices_companyId_deletedAt_idx" ON "proforma_invoices"("companyId", "deletedAt");

-- CreateIndex
CREATE INDEX "proforma_invoice_orders_orderId_idx" ON "proforma_invoice_orders"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "proforma_invoice_orders_piId_orderId_key" ON "proforma_invoice_orders"("piId", "orderId");

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "company_contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_order_items" ADD CONSTRAINT "sales_order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "sales_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_order_items" ADD CONSTRAINT "sales_order_items_itemCatalogueId_fkey" FOREIGN KEY ("itemCatalogueId") REFERENCES "item_catalogues"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_histories" ADD CONSTRAINT "order_status_histories_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "sales_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_histories" ADD CONSTRAINT "order_status_histories_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proforma_invoices" ADD CONSTRAINT "proforma_invoices_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proforma_invoices" ADD CONSTRAINT "proforma_invoices_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proforma_invoice_orders" ADD CONSTRAINT "proforma_invoice_orders_piId_fkey" FOREIGN KEY ("piId") REFERENCES "proforma_invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proforma_invoice_orders" ADD CONSTRAINT "proforma_invoice_orders_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "sales_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
