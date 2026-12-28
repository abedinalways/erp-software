-- CreateTable
CREATE TABLE "item_catalogues" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "defaultUom" TEXT NOT NULL DEFAULT 'pcs',
    "description" TEXT,
    "specFields" JSONB NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "item_catalogues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_material_catalogues" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "countSpec" TEXT,
    "defaultUom" TEXT NOT NULL DEFAULT 'kg',
    "reorderLevel" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "trackColorAndLot" BOOLEAN NOT NULL DEFAULT true,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "raw_material_catalogues_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "item_catalogues_code_key" ON "item_catalogues"("code");

-- CreateIndex
CREATE INDEX "item_catalogues_category_isActive_idx" ON "item_catalogues"("category", "isActive");

-- CreateIndex
CREATE INDEX "item_catalogues_deletedAt_idx" ON "item_catalogues"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "raw_material_catalogues_code_key" ON "raw_material_catalogues"("code");

-- CreateIndex
CREATE INDEX "raw_material_catalogues_isActive_deletedAt_idx" ON "raw_material_catalogues"("isActive", "deletedAt");
