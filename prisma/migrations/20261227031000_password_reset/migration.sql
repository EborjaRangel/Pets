-- AlterTable
ALTER TABLE "users" ADD COLUMN "reset_token_hash" TEXT;
ALTER TABLE "users" ADD COLUMN "reset_token_expires_at" TIMESTAMPTZ(6);

CREATE INDEX "users_reset_token_hash_idx" ON "users"("reset_token_hash");
