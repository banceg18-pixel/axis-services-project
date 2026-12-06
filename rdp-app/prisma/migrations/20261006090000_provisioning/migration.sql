-- AlterTable
ALTER TABLE "servers" ADD COLUMN     "failure_reason" TEXT,
ADD COLUMN     "provider_requested_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "servers_user_id_idx" ON "servers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "servers_order_id_attempt_key" ON "servers"("order_id", "attempt");

