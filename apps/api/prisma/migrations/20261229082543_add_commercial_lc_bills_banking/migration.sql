-- CreateEnum
CREATE TYPE "AccountCategory" AS ENUM ('BANK', 'OVERDRAFT', 'MFS', 'CASH');

-- CreateEnum
CREATE TYPE "LcStatus" AS ENUM ('DRAFT', 'OPENED', 'AMENDED', 'DOCS_SUBMITTED', 'ACCEPTED', 'MATURED', 'REALIZED');

-- CreateEnum
CREATE TYPE "BillType" AS ENUM ('LC_COMMERCIAL', 'CASH_INVOICE');

-- CreateEnum
CREATE TYPE "BillStatus" AS ENUM ('UNPAID', 'PARTIAL', 'PAID', 'CANCELLED');

-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "AccountCategory" NOT NULL,
    "bankName" TEXT,
    "branchName" TEXT,
    "accountNumber" TEXT,
    "swiftCode" TEXT,
    "routingNumber" TEXT,
    "currency" "CurrencyCode" NOT NULL DEFAULT 'BDT',
    "openingBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "currentBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "isLcEligible" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account_transfers" (
    "id" TEXT NOT NULL,
    "transferNumber" TEXT NOT NULL,
    "fromAccountId" TEXT NOT NULL,
    "toAccountId" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" "CurrencyCode" NOT NULL DEFAULT 'BDT',
    "transferDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reference" TEXT,
    "note" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "account_transfers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "letters_of_credit" (
    "id" TEXT NOT NULL,
    "lcNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "beneficiaryAccountId" TEXT,
    "issuingBank" TEXT NOT NULL,
    "advisingBank" TEXT,
    "lcDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shipmentDate" TIMESTAMP(3),
    "expiryDate" TIMESTAMP(3),
    "tenorDays" INTEGER NOT NULL DEFAULT 90,
    "maturityDate" TIMESTAMP(3),
    "lcValueUsd" DECIMAL(14,2) NOT NULL,
    "status" "LcStatus" NOT NULL DEFAULT 'OPENED',
    "docsSubmittedAt" TIMESTAMP(3),
    "acceptedAt" TIMESTAMP(3),
    "realizedAt" TIMESTAMP(3),
    "realizedAmountUsd" DECIMAL(14,2),
    "remarks" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "letters_of_credit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "letter_of_credit_pis" (
    "id" TEXT NOT NULL,
    "lcId" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "letter_of_credit_pis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lc_amendments" (
    "id" TEXT NOT NULL,
    "lcId" TEXT NOT NULL,
    "amendmentNo" INTEGER NOT NULL,
    "amendmentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "newLcValueUsd" DECIMAL(14,2),
    "newShipmentDate" TIMESTAMP(3),
    "newExpiryDate" TIMESTAMP(3),
    "summary" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lc_amendments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_bills" (
    "id" TEXT NOT NULL,
    "billNumber" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "lcId" TEXT,
    "billType" "BillType" NOT NULL DEFAULT 'LC_COMMERCIAL',
    "billDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dueDate" TIMESTAMP(3),
    "currency" "CurrencyCode" NOT NULL DEFAULT 'USD',
    "exchangeRateBdt" DECIMAL(10,4),
    "totalAmount" DECIMAL(14,2) NOT NULL,
    "paidAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "status" "BillStatus" NOT NULL DEFAULT 'UNPAID',
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "buyer_bills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_bill_challans" (
    "id" TEXT NOT NULL,
    "billId" TEXT NOT NULL,
    "challanId" TEXT NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyer_bill_challans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buyer_bill_payments" (
    "id" TEXT NOT NULL,
    "billId" TEXT NOT NULL,
    "bankAccountId" TEXT NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "amount" DECIMAL(14,2) NOT NULL,
    "bankCharge" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "reference" TEXT,
    "note" TEXT,
    "recordedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buyer_bill_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bank_accounts_category_isActive_idx" ON "bank_accounts"("category", "isActive");

-- CreateIndex
CREATE INDEX "bank_accounts_deletedAt_idx" ON "bank_accounts"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "account_transfers_transferNumber_key" ON "account_transfers"("transferNumber");

-- CreateIndex
CREATE INDEX "account_transfers_fromAccountId_transferDate_idx" ON "account_transfers"("fromAccountId", "transferDate");

-- CreateIndex
CREATE INDEX "account_transfers_toAccountId_transferDate_idx" ON "account_transfers"("toAccountId", "transferDate");

-- CreateIndex
CREATE UNIQUE INDEX "letters_of_credit_lcNumber_key" ON "letters_of_credit"("lcNumber");

-- CreateIndex
CREATE INDEX "letters_of_credit_companyId_status_idx" ON "letters_of_credit"("companyId", "status");

-- CreateIndex
CREATE INDEX "letters_of_credit_deletedAt_idx" ON "letters_of_credit"("deletedAt");

-- CreateIndex
CREATE INDEX "letter_of_credit_pis_piId_idx" ON "letter_of_credit_pis"("piId");

-- CreateIndex
CREATE UNIQUE INDEX "letter_of_credit_pis_lcId_piId_key" ON "letter_of_credit_pis"("lcId", "piId");

-- CreateIndex
CREATE INDEX "lc_amendments_lcId_idx" ON "lc_amendments"("lcId");

-- CreateIndex
CREATE UNIQUE INDEX "lc_amendments_lcId_amendmentNo_key" ON "lc_amendments"("lcId", "amendmentNo");

-- CreateIndex
CREATE UNIQUE INDEX "buyer_bills_billNumber_key" ON "buyer_bills"("billNumber");

-- CreateIndex
CREATE INDEX "buyer_bills_companyId_status_idx" ON "buyer_bills"("companyId", "status");

-- CreateIndex
CREATE INDEX "buyer_bills_lcId_idx" ON "buyer_bills"("lcId");

-- CreateIndex
CREATE INDEX "buyer_bills_deletedAt_idx" ON "buyer_bills"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "buyer_bill_challans_challanId_key" ON "buyer_bill_challans"("challanId");

-- CreateIndex
CREATE INDEX "buyer_bill_challans_billId_idx" ON "buyer_bill_challans"("billId");

-- CreateIndex
CREATE INDEX "buyer_bill_payments_billId_idx" ON "buyer_bill_payments"("billId");

-- CreateIndex
CREATE INDEX "buyer_bill_payments_bankAccountId_idx" ON "buyer_bill_payments"("bankAccountId");

-- AddForeignKey
ALTER TABLE "account_transfers" ADD CONSTRAINT "account_transfers_fromAccountId_fkey" FOREIGN KEY ("fromAccountId") REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account_transfers" ADD CONSTRAINT "account_transfers_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letters_of_credit" ADD CONSTRAINT "letters_of_credit_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letters_of_credit" ADD CONSTRAINT "letters_of_credit_beneficiaryAccountId_fkey" FOREIGN KEY ("beneficiaryAccountId") REFERENCES "bank_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letter_of_credit_pis" ADD CONSTRAINT "letter_of_credit_pis_lcId_fkey" FOREIGN KEY ("lcId") REFERENCES "letters_of_credit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "letter_of_credit_pis" ADD CONSTRAINT "letter_of_credit_pis_piId_fkey" FOREIGN KEY ("piId") REFERENCES "proforma_invoices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lc_amendments" ADD CONSTRAINT "lc_amendments_lcId_fkey" FOREIGN KEY ("lcId") REFERENCES "letters_of_credit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bills" ADD CONSTRAINT "buyer_bills_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bills" ADD CONSTRAINT "buyer_bills_lcId_fkey" FOREIGN KEY ("lcId") REFERENCES "letters_of_credit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bill_challans" ADD CONSTRAINT "buyer_bill_challans_billId_fkey" FOREIGN KEY ("billId") REFERENCES "buyer_bills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bill_challans" ADD CONSTRAINT "buyer_bill_challans_challanId_fkey" FOREIGN KEY ("challanId") REFERENCES "delivery_challans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bill_payments" ADD CONSTRAINT "buyer_bill_payments_billId_fkey" FOREIGN KEY ("billId") REFERENCES "buyer_bills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buyer_bill_payments" ADD CONSTRAINT "buyer_bill_payments_bankAccountId_fkey" FOREIGN KEY ("bankAccountId") REFERENCES "bank_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
