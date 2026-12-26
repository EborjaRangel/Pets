-- AlterTable
ALTER TABLE "users" ADD COLUMN "voluntary_consent_at" TIMESTAMPTZ(6);
ALTER TABLE "users" ADD COLUMN "consent_token_hash" TEXT;
ALTER TABLE "users" ADD COLUMN "consent_token_expires_at" TIMESTAMPTZ(6);

UPDATE "users"
SET "voluntary_consent_at" = CURRENT_TIMESTAMP
WHERE "voluntary_consent_at" IS NULL;

CREATE INDEX "users_consent_token_hash_idx" ON "users"("consent_token_hash");
