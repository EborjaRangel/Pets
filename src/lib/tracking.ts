export type TrackPoint = {
  lat: number;
  lng: number;
  at: string;
  label: string;
  kind: "lost" | "sighting";
};

export type TrackSegment = {
  fromLabel: string;
  toLabel: string;
  distanceMeters: number;
  elapsedMs: number;
  source: "mapbox" | "linea";
};

export function formatDistance(meters: number) {
  if (!Number.isFinite(meters) || meters < 0) return "—";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters >= 10000 ? 1 : 2)} km`;
}

export function formatElapsed(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  if (ms < 60000) return `${Math.max(0, Math.round(ms / 1000))} s`;
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days} d`);
  if (hours) parts.push(`${hours} h`);
  if (minutes || parts.length === 0) parts.push(`${minutes} min`);
  return parts.join(" ");
}

export function haversineMeters(from: TrackPoint, to: TrackPoint) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earth = 6371000;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function straightSegments(points: TrackPoint[]): TrackSegment[] {
  const segments: TrackSegment[] = [];
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1];
    const to = points[i];
    segments.push({
      fromLabel: from.label,
      toLabel: to.label,
      distanceMeters: haversineMeters(from, to),
      elapsedMs: new Date(to.at).getTime() - new Date(from.at).getTime(),
      source: "linea",
    });
  }
  return segments;
}
