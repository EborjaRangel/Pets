-- CreateEnum
CREATE TYPE "CareKind" AS ENUM ('CONSULTA', 'TRATAMIENTO');

-- CreateTable
CREATE TABLE "pet_care_records" (
    "id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "kind" "CareKind" NOT NULL,
    "care_date" DATE NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pet_care_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pet_care_records_pet_id_care_date_idx" ON "pet_care_records"("pet_id", "care_date");

-- AddForeignKey
ALTER TABLE "pet_care_records" ADD CONSTRAINT "pet_care_records_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
