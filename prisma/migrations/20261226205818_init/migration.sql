-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('DUENO', 'ADMIN');

-- CreateEnum
CREATE TYPE "PetSpecies" AS ENUM ('PERRO', 'GATO');

-- CreateEnum
CREATE TYPE "PetSex" AS ENUM ('MACHO', 'HEMBRA');

-- CreateEnum
CREATE TYPE "PetStatus" AS ENUM ('ACTIVA', 'EXTRAVIADA');

-- CreateEnum
CREATE TYPE "PhotoShot" AS ENUM ('FRONTAL', 'LATERAL_IZQUIERDO', 'LATERAL_DERECHO', 'CUERPO_COMPLETO', 'CON_TUTOR');

-- CreateEnum
CREATE TYPE "AlertStatus" AS ENUM ('ABIERTA', 'EN_SEGUIMIENTO', 'RECUPERADA', 'CERRADA');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'DUENO',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "owner_profiles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "street" TEXT NOT NULL,
    "ext_number" TEXT NOT NULL,
    "colonia" TEXT NOT NULL,
    "postal_code" TEXT NOT NULL,
    "borough" TEXT NOT NULL DEFAULT 'Coyoacán',
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "owner_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pets" (
    "id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "folio" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "species" "PetSpecies" NOT NULL,
    "breed" TEXT NOT NULL,
    "sex" "PetSex" NOT NULL,
    "age_years" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "marks" TEXT NOT NULL,
    "sterilized" BOOLEAN NOT NULL DEFAULT false,
    "vaccines" TEXT NOT NULL,
    "microchip" TEXT,
    "status" "PetStatus" NOT NULL DEFAULT 'ACTIVA',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pet_photos" (
    "id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "shot_type" "PhotoShot" NOT NULL,
    "file_path" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pet_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lost_alerts" (
    "id" UUID NOT NULL,
    "pet_id" UUID NOT NULL,
    "reporter_id" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "colonia_hint" TEXT,
    "status" "AlertStatus" NOT NULL DEFAULT 'ABIERTA',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "lost_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sightings" (
    "id" UUID NOT NULL,
    "alert_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "photo_path" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sightings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alert_updates" (
    "id" UUID NOT NULL,
    "alert_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "note" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "alert_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "alert_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "read_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "colonias_coyoacan" (
    "id" UUID NOT NULL,
    "postal_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "colonias_coyoacan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_active_idx" ON "users"("role", "active");

-- CreateIndex
CREATE UNIQUE INDEX "owner_profiles_user_id_key" ON "owner_profiles"("user_id");

-- CreateIndex
CREATE INDEX "owner_profiles_postal_code_colonia_idx" ON "owner_profiles"("postal_code", "colonia");

-- CreateIndex
CREATE UNIQUE INDEX "pets_folio_key" ON "pets"("folio");

-- CreateIndex
CREATE INDEX "pets_owner_id_idx" ON "pets"("owner_id");

-- CreateIndex
CREATE INDEX "pets_status_idx" ON "pets"("status");

-- CreateIndex
CREATE INDEX "pets_species_idx" ON "pets"("species");

-- CreateIndex
CREATE UNIQUE INDEX "pet_photos_pet_id_shot_type_key" ON "pet_photos"("pet_id", "shot_type");

-- CreateIndex
CREATE INDEX "lost_alerts_status_created_at_idx" ON "lost_alerts"("status", "created_at");

-- CreateIndex
CREATE INDEX "lost_alerts_reporter_id_idx" ON "lost_alerts"("reporter_id");

-- CreateIndex
CREATE INDEX "lost_alerts_pet_id_idx" ON "lost_alerts"("pet_id");

-- CreateIndex
CREATE INDEX "sightings_alert_id_created_at_idx" ON "sightings"("alert_id", "created_at");

-- CreateIndex
CREATE INDEX "alert_updates_alert_id_created_at_idx" ON "alert_updates"("alert_id", "created_at");

-- CreateIndex
CREATE INDEX "notifications_user_id_read_at_idx" ON "notifications"("user_id", "read_at");

-- CreateIndex
CREATE INDEX "colonias_coyoacan_postal_code_idx" ON "colonias_coyoacan"("postal_code");

-- CreateIndex
CREATE UNIQUE INDEX "colonias_coyoacan_postal_code_name_key" ON "colonias_coyoacan"("postal_code", "name");

-- AddForeignKey
ALTER TABLE "owner_profiles" ADD CONSTRAINT "owner_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pets" ADD CONSTRAINT "pets_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pet_photos" ADD CONSTRAINT "pet_photos_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lost_alerts" ADD CONSTRAINT "lost_alerts_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lost_alerts" ADD CONSTRAINT "lost_alerts_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sightings" ADD CONSTRAINT "sightings_alert_id_fkey" FOREIGN KEY ("alert_id") REFERENCES "lost_alerts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sightings" ADD CONSTRAINT "sightings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alert_updates" ADD CONSTRAINT "alert_updates_alert_id_fkey" FOREIGN KEY ("alert_id") REFERENCES "lost_alerts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alert_updates" ADD CONSTRAINT "alert_updates_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_alert_id_fkey" FOREIGN KEY ("alert_id") REFERENCES "lost_alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
