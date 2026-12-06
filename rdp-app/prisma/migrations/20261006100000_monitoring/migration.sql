-- AlterTable
ALTER TABLE "providers" ADD COLUMN     "api_checked_at" TIMESTAMP(3),
ADD COLUMN     "api_error" TEXT,
ADD COLUMN     "api_status" TEXT,
ADD COLUMN     "balance" DECIMAL(14,2),
ADD COLUMN     "balance_currency" TEXT,
ADD COLUMN     "low_balance_alert_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "system_status" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_status_pkey" PRIMARY KEY ("key")
);

