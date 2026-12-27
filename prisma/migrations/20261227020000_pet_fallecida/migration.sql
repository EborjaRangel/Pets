-- AlterEnum
ALTER TYPE "PetStatus" ADD VALUE 'FALLECIDA';

-- AlterTable
ALTER TABLE "pets" ADD COLUMN "death_date" DATE;
ALTER TABLE "pets" ADD COLUMN "death_cause" TEXT;
