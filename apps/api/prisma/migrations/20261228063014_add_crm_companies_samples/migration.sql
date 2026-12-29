-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'BLACKLISTED');

-- CreateEnum
CREATE TYPE "SampleStatus" AS ENUM ('REQUESTED', 'IN_DEVELOPMENT', 'SUBMITTED', 'APPROVED', 'REVISION_NEEDED', 'REJECTED');

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Bangladesh',
    "website" TEXT,
    "address" TEXT,
    "creditLimitUsd" DECIMAL(14,2),
    "status" "CompanyStatus" NOT NULL DEFAULT 'ACTIVE',
    "marketingOfficerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_contacts" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "designation" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sample_requests" (
    "id" TEXT NOT NULL,
    "sampleNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "contactId" TEXT,
    "itemCatalogueId" TEXT,
    "itemName" TEXT NOT NULL,
    "endBuyer" TEXT,
    "styleNumber" TEXT,
    "color" TEXT,
    "measurement" TEXT,
    "uom" TEXT NOT NULL DEFAULT 'yard',
    "quantity" DECIMAL(14,2) NOT NULL,
    "materialCostUsd" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "overheadCostUsd" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "quotedRateUsd" DECIMAL(14,4) NOT NULL DEFAULT 0,
    "status" "SampleStatus" NOT NULL DEFAULT 'REQUESTED',
    "targetDate" TIMESTAMP(3),
    "remarks" TEXT,
    "requestedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "sample_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "companies_status_deletedAt_idx" ON "companies"("status", "deletedAt");

-- CreateIndex
CREATE INDEX "companies_marketingOfficerId_idx" ON "companies"("marketingOfficerId");

-- CreateIndex
CREATE INDEX "company_contacts_companyId_isPrimary_idx" ON "company_contacts"("companyId", "isPrimary");

-- CreateIndex
CREATE UNIQUE INDEX "sample_requests_sampleNumber_key" ON "sample_requests"("sampleNumber");

-- CreateIndex
CREATE INDEX "sample_requests_companyId_status_idx" ON "sample_requests"("companyId", "status");

-- CreateIndex
CREATE INDEX "sample_requests_requestedById_status_idx" ON "sample_requests"("requestedById", "status");

-- CreateIndex
CREATE INDEX "sample_requests_deletedAt_idx" ON "sample_requests"("deletedAt");

-- AddForeignKey
ALTER TABLE "companies" ADD CONSTRAINT "companies_marketingOfficerId_fkey" FOREIGN KEY ("marketingOfficerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_contacts" ADD CONSTRAINT "company_contacts_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_requests" ADD CONSTRAINT "sample_requests_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_requests" ADD CONSTRAINT "sample_requests_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "company_contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_requests" ADD CONSTRAINT "sample_requests_itemCatalogueId_fkey" FOREIGN KEY ("itemCatalogueId") REFERENCES "item_catalogues"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sample_requests" ADD CONSTRAINT "sample_requests_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
