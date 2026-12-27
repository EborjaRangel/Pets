import { prisma } from "@/lib/prisma";
import { MAPBOX_TOKEN } from "@/lib/mapbox";
import {
  straightSegments,
  type TrackPoint,
  type TrackSegment,
} from "@/lib/tracking";

type SightingInput = {
  id: string;
  lat: number;
  lng: number;
  createdAt: Date;
};

type AlertTrackInput = {
  id: string;
  lat: number;
  lng: number;
  createdAt: Date;
  sightings: SightingInput[];
};

export type StoredTrackPoint = {
  lat: number;
  lng: number;
  at: string;
  label: string;
  kind: "lost" | "sighting";
  pin: string;
};

export type StoredTrack = {
  path: [number, number][];
  totalDistanceM: number;
  totalElapsedMs: number;
  source: string;
  points: StoredTrackPoint[];
  segments: TrackSegment[];
};

type RouteResult = {
  path: [number, number][];
  segments: TrackSegment[];
  source: "mapbox" | "linea";
};

function orderedSightings(sightings: SightingInput[]) {
  return [...sightings].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export function trackFingerprint(alert: AlertTrackInput) {
  const sightings = orderedSightings(alert.sightings)
    .map((sighting) => `${sighting.id}:${sighting.lat}:${sighting.lng}:${sighting.createdAt.toISOString()}`)
    .join("|");
  return `${alert.lat}:${alert.lng}:${alert.createdAt.toISOString()}|${sightings}`;
}

function buildPoints(alert: AlertTrackInput): Array<TrackPoint & { sightingId: string | null; pin: string }> {
  const sightings = orderedSightings(alert.sightings);
  return [
    {
      lat: alert.lat,
      lng: alert.lng,
      at: alert.createdAt.toISOString(),
      label: "Extravío",
      kind: "lost",
      sightingId: null,
      pin: "E",
    },
    ...sightings.map((sighting, index) => ({
      lat: sighting.lat,
      lng: sighting.lng,
      at: sighting.createdAt.toISOString(),
      label: index === sightings.length - 1 ? "Último avistamiento" : `Avistamiento ${index + 1}`,
      kind: "sighting" as const,
      sightingId: sighting.id,
      pin: String(index + 1),
    })),
  ];
}

async function fetchMapboxTrack(points: TrackPoint[]): Promise<RouteResult | null> {
  if (!MAPBOX_TOKEN || points.length < 2) return null;
  const coords = points.map((point) => `${point.lng},${point.lat}`).join(";");
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/walking/${coords}` +
    `?geometries=geojson&overview=full&steps=false&access_token=${MAPBOX_TOKEN}`;
  const response = await fetch(url);
  if (!response.ok) return null;
  const payload = (await response.json()) as {
    routes?: {
      geometry?: { coordinates?: [number, number][] };
      legs?: { distance: number }[];
    }[];
  };
  const route = payload.routes?.[0];
  if (!route?.legs || route.legs.length !== points.length - 1) return null;
  return {
    path: route.geometry?.coordinates?.length
      ? route.geometry.coordinates
      : points.map((point) => [point.lng, point.lat]),
    segments: route.legs.map((leg, index) => ({
      fromLabel: points[index].label,
      toLabel: points[index + 1].label,
      distanceMeters: leg.distance,
      elapsedMs: new Date(points[index + 1].at).getTime() - new Date(points[index].at).getTime(),
      source: "mapbox" as const,
    })),
    source: "mapbox",
  };
}

function fallbackRoute(points: TrackPoint[]): RouteResult {
  return {
    path: points.map((point) => [point.lng, point.lat]),
    segments: straightSegments(points),
    source: "linea",
  };
}

function toStoredTrack(track: {
  path: unknown;
  totalDistanceM: number;
  totalElapsedMs: number;
  source: string;
  points: {
    lat: number;
    lng: number;
    at: Date;
    label: string;
    kind: string;
    sequence: number;
  }[];
  segments: {
    fromLabel: string;
    toLabel: string;
    distanceMeters: number;
    elapsedMs: number;
    source: string;
  }[];
}): StoredTrack {
  const path = Array.isArray(track.path) ? (track.path as [number, number][]) : [];
  const points = [...track.points].sort((a, b) => a.sequence - b.sequence);
  return {
    path,
    totalDistanceM: track.totalDistanceM,
    totalElapsedMs: track.totalElapsedMs,
    source: track.source,
    points: points.map((point, index) => ({
      lat: point.lat,
      lng: point.lng,
      at: point.at.toISOString(),
      label: point.label,
      kind: point.kind === "lost" ? "lost" : "sighting",
      pin: point.kind === "lost" ? "E" : String(index),
    })),
    segments: track.segments.map((segment) => ({
      fromLabel: segment.fromLabel,
      toLabel: segment.toLabel,
      distanceMeters: segment.distanceMeters,
      elapsedMs: segment.elapsedMs,
      source: segment.source === "mapbox" ? "mapbox" : "linea",
    })),
  };
}

async function loadStoredTrack(alertId: string) {
  return prisma.alertTrack.findUnique({
    where: { alertId },
    include: {
      points: { orderBy: { sequence: "asc" } },
      segments: { orderBy: { sequence: "asc" } },
    },
  });
}

export async function persistAlertTrack(alertId: string) {
  const alert = await prisma.lostAlert.findUnique({
    where: { id: alertId },
    include: { sightings: { orderBy: { createdAt: "asc" } } },
  });
  if (!alert) return null;

  if (alert.sightings.length === 0) {
    await prisma.alertTrack.deleteMany({ where: { alertId } });
    return null;
  }

  const fingerprint = trackFingerprint(alert);
  const existing = await loadStoredTrack(alertId);
  if (existing && existing.fingerprint === fingerprint && existing.source === "mapbox") {
    return toStoredTrack(existing);
  }

  const points = buildPoints(alert);
  let route: RouteResult;
  try {
    route = (await fetchMapboxTrack(points)) ?? fallbackRoute(points);
  } catch {
    route = fallbackRoute(points);
  }

  const totalDistanceM = route.segments.reduce((sum, segment) => sum + segment.distanceMeters, 0);
  const totalElapsedMs =
    new Date(points[points.length - 1].at).getTime() - new Date(points[0].at).getTime();

  const saved = await prisma.$transaction(async (tx) => {
    const track = await tx.alertTrack.upsert({
      where: { alertId },
      create: {
        alertId,
        fingerprint,
        path: route.path,
        totalDistanceM,
        totalElapsedMs,
        source: route.source,
        computedAt: new Date(),
      },
      update: {
        fingerprint,
        path: route.path,
        totalDistanceM,
        totalElapsedMs,
        source: route.source,
        computedAt: new Date(),
      },
    });
    await tx.alertTrackPoint.deleteMany({ where: { trackId: track.id } });
    await tx.alertTrackSegment.deleteMany({ where: { trackId: track.id } });
    await tx.alertTrackPoint.createMany({
      data: points.map((point, index) => ({
        trackId: track.id,
        sequence: index,
        kind: point.kind,
        sightingId: point.sightingId,
        label: point.label,
        lat: point.lat,
        lng: point.lng,
        at: new Date(point.at),
      })),
    });
    await tx.alertTrackSegment.createMany({
      data: route.segments.map((segment, index) => ({
        trackId: track.id,
        sequence: index,
        fromLabel: segment.fromLabel,
        toLabel: segment.toLabel,
        fromLat: points[index].lat,
        fromLng: points[index].lng,
        toLat: points[index + 1].lat,
        toLng: points[index + 1].lng,
        fromAt: new Date(points[index].at),
        toAt: new Date(points[index + 1].at),
        distanceMeters: segment.distanceMeters,
        elapsedMs: segment.elapsedMs,
        source: segment.source,
      })),
    });
    return tx.alertTrack.findUniqueOrThrow({
      where: { id: track.id },
      include: {
        points: { orderBy: { sequence: "asc" } },
        segments: { orderBy: { sequence: "asc" } },
      },
    });
  });

  return toStoredTrack(saved);
}
