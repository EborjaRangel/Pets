-- AlterTable
ALTER TABLE "lost_alerts" ADD COLUMN "recovered_at" TIMESTAMPTZ(6);

-- Backfill recovery time for alerts already marked recovered
UPDATE "lost_alerts" AS a
SET "recovered_at" = COALESCE(
  (
    SELECT MIN(u."created_at")
    FROM "alert_updates" u
    WHERE u."alert_id" = a."id"
      AND u."note" ILIKE '%RECUPERADA%'
  ),
  a."updated_at"
)
WHERE a."status" = 'RECUPERADA';
