-- CreateTable
CREATE TABLE "alert_tracks" (
    "id" UUID NOT NULL,
    "alert_id" UUID NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "path" JSONB NOT NULL,
    "total_distance_m" DOUBLE PRECISION NOT NULL,
    "total_elapsed_ms" DOUBLE PRECISION NOT NULL,
    "source" TEXT NOT NULL,
    "computed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "alert_tracks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alert_track_points" (
    "id" UUID NOT NULL,
    "track_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "sighting_id" UUID,
    "label" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alert_track_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alert_track_segments" (
    "id" UUID NOT NULL,
    "track_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "from_label" TEXT NOT NULL,
    "to_label" TEXT NOT NULL,
    "from_lat" DOUBLE PRECISION NOT NULL,
    "from_lng" DOUBLE PRECISION NOT NULL,
    "to_lat" DOUBLE PRECISION NOT NULL,
    "to_lng" DOUBLE PRECISION NOT NULL,
    "from_at" TIMESTAMPTZ(6) NOT NULL,
    "to_at" TIMESTAMPTZ(6) NOT NULL,
    "distance_meters" DOUBLE PRECISION NOT NULL,
    "elapsed_ms" DOUBLE PRECISION NOT NULL,
    "source" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "alert_track_segments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "alert_tracks_alert_id_key" ON "alert_tracks"("alert_id");

-- CreateIndex
CREATE UNIQUE INDEX "alert_track_points_track_id_sequence_key" ON "alert_track_points"("track_id", "sequence");

-- CreateIndex
CREATE INDEX "alert_track_points_sighting_id_idx" ON "alert_track_points"("sighting_id");

-- CreateIndex
CREATE UNIQUE INDEX "alert_track_segments_track_id_sequence_key" ON "alert_track_segments"("track_id", "sequence");

-- AddForeignKey
ALTER TABLE "alert_tracks" ADD CONSTRAINT "alert_tracks_alert_id_fkey" FOREIGN KEY ("alert_id") REFERENCES "lost_alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alert_track_points" ADD CONSTRAINT "alert_track_points_track_id_fkey" FOREIGN KEY ("track_id") REFERENCES "alert_tracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alert_track_segments" ADD CONSTRAINT "alert_track_segments_track_id_fkey" FOREIGN KEY ("track_id") REFERENCES "alert_tracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
