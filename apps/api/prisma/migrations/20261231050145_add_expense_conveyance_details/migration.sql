-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ExpenseCategory" ADD VALUE 'CONVEYANCE';
ALTER TYPE "ExpenseCategory" ADD VALUE 'ENTERTAINMENT';
ALTER TYPE "ExpenseCategory" ADD VALUE 'OFFICE_SUPPLIES';
ALTER TYPE "ExpenseCategory" ADD VALUE 'TELEPHONE_INTERNET';
ALTER TYPE "ExpenseCategory" ADD VALUE 'PRINTING_STATIONERY';
ALTER TYPE "ExpenseCategory" ADD VALUE 'SECURITY';
ALTER TYPE "ExpenseCategory" ADD VALUE 'STAFF_WELFARE';
ALTER TYPE "ExpenseCategory" ADD VALUE 'MARKETING_PROMOTION';

-- AlterTable
ALTER TABLE "expenses" ADD COLUMN     "advanceAmount" DECIMAL(14,2) NOT NULL DEFAULT 0,
ADD COLUMN     "advanceFrom" TEXT,
ADD COLUMN     "boughtFrom" TEXT,
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "lineItems" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "submittedBy" TEXT;
