-- AlterTable
ALTER TABLE "pet_care_records" ADD COLUMN "diagnosis" TEXT NOT NULL DEFAULT '';
ALTER TABLE "pet_care_records" ADD COLUMN "treatment" TEXT NOT NULL DEFAULT '';

UPDATE "pet_care_records"
SET "diagnosis" = "description"
WHERE "diagnosis" = '';

-- CreateTable
CREATE TABLE "pet_vaccine_records" (
    "id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "vaccine" TEXT NOT NULL,
    "applied_date" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pet_vaccine_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pet_vaccine_records_pet_id_applied_date_idx" ON "pet_vaccine_records"("pet_id", "applied_date");

-- AddForeignKey
ALTER TABLE "pet_vaccine_records" ADD CONSTRAINT "pet_vaccine_records_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
