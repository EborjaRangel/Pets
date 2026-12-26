-- AlterTable
ALTER TABLE "users" ADD COLUMN "first_name" TEXT;
ALTER TABLE "users" ADD COLUMN "last_name" TEXT;
ALTER TABLE "users" ADD COLUMN "second_last_name" TEXT;
ALTER TABLE "users" ADD COLUMN "birth_date" DATE;
ALTER TABLE "users" ADD COLUMN "curp" TEXT;

UPDATE "users"
SET
  "first_name" = split_part("full_name", ' ', 1),
  "last_name" = COALESCE(NULLIF(split_part("full_name", ' ', 2), ''), "full_name"),
  "second_last_name" = NULLIF(split_part("full_name", ' ', 3), '')
WHERE "first_name" IS NULL;

ALTER TABLE "users" ALTER COLUMN "first_name" SET NOT NULL;
ALTER TABLE "users" ALTER COLUMN "last_name" SET NOT NULL;

CREATE UNIQUE INDEX "users_curp_key" ON "users"("curp");

ALTER TABLE "users"
ADD CONSTRAINT "users_curp_format"
CHECK (
  "curp" IS NULL
  OR "curp" ~ '^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[A-Z0-9][0-9]$'
);
