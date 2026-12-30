-- CreateEnum
CREATE TYPE "LabDipStatus" AS ENUM ('PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ComplianceStandard" AS ENUM ('OEKO_TEX_100', 'FSC', 'GRS', 'GOTS', 'ISO_9001', 'BSCI');

-- CreateTable
CREATE TABLE "item_bom_recipes" (
    "id" TEXT NOT NULL,
    "itemCatalogueId" TEXT NOT NULL,
    "rmCatalogueId" TEXT NOT NULL,
    "qtyPer1000Units" DECIMAL(14,4) NOT NULL,
    "wastagePercent" DECIMAL(5,2) NOT NULL DEFAULT 3,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_bom_recipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_dip_approvals" (
    "id" TEXT NOT NULL,
    "labDipCode" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "buyerBrand" TEXT,
    "styleNumber" TEXT,
    "colorName" TEXT NOT NULL,
    "pantoneRef" TEXT,
    "shadeOption" TEXT NOT NULL DEFAULT 'Shade A',
    "status" "LabDipStatus" NOT NULL DEFAULT 'PENDING',
    "submittedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "remarks" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lab_dip_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplier_certificates" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "standard" "ComplianceStandard" NOT NULL,
    "certificateNo" TEXT NOT NULL,
    "issuedBy" TEXT,
    "validFrom" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "supplier_certificates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "item_bom_recipes_itemCatalogueId_idx" ON "item_bom_recipes"("itemCatalogueId");

-- CreateIndex
CREATE UNIQUE INDEX "item_bom_recipes_itemCatalogueId_rmCatalogueId_key" ON "item_bom_recipes"("itemCatalogueId", "rmCatalogueId");

-- CreateIndex
CREATE UNIQUE INDEX "lab_dip_approvals_labDipCode_key" ON "lab_dip_approvals"("labDipCode");

-- CreateIndex
CREATE INDEX "lab_dip_approvals_companyId_status_idx" ON "lab_dip_approvals"("companyId", "status");

-- CreateIndex
CREATE INDEX "supplier_certificates_supplierId_expiresAt_idx" ON "supplier_certificates"("supplierId", "expiresAt");

-- AddForeignKey
ALTER TABLE "item_bom_recipes" ADD CONSTRAINT "item_bom_recipes_itemCatalogueId_fkey" FOREIGN KEY ("itemCatalogueId") REFERENCES "item_catalogues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_bom_recipes" ADD CONSTRAINT "item_bom_recipes_rmCatalogueId_fkey" FOREIGN KEY ("rmCatalogueId") REFERENCES "raw_material_catalogues"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lab_dip_approvals" ADD CONSTRAINT "lab_dip_approvals_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_certificates" ADD CONSTRAINT "supplier_certificates_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
