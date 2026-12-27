import { MapboxMap } from "@/components/MapboxMap";
import { formatSightingDateTime } from "@/lib/datetime";
import type { StoredTrack } from "@/lib/alertTrack";
import { formatDistance, formatElapsed } from "@/lib/tracking";

type Props = {
  lost: { lat: number; lng: number; at: string };
  track: StoredTrack | null;
};

export function AlertTracking({ lost, track }: Props) {
  const points = track?.points.length
    ? track.points
    : [
        {
          lat: lost.lat,
          lng: lost.lng,
          at: lost.at,
          label: "Extravío",
          kind: "lost" as const,
          pin: "E",
        },
      ];

  return (
    <div>
      <MapboxMap
        size="lg"
        path={track?.path ?? []}
        markers={points.map((point, index) => ({
          lat: point.lat,
          lng: point.lng,
          color: point.kind === "lost" ? "#d13438" : index === points.length - 1 ? "#107c10" : "#0078d4",
          pin: point.pin,
          label: `${point.label} · ${formatSightingDateTime(point.at)}`,
        }))}
      />
      {track && track.segments.length > 0 ? (
        <section className="card p-4 mt-4">
          <h2 className="font-semibold">Tracking del recorrido</h2>
          <p className="text-sm text-ink-secondary mt-1">
            Puntos unidos en orden cronológico, del extravío al último avistamiento.
          </p>
          {track.source === "linea" ? (
            <p className="text-sm mt-2">Mapbox no devolvió ruta. Quedó guardada la distancia en línea recta.</p>
          ) : null}
          <p className="text-sm mt-3">
            Distancia del recorrido: <strong>{formatDistance(track.totalDistanceM)}</strong>
          </p>
          <p className="text-sm mt-1">
            Tiempo desde el extravío hasta el último avistamiento:{" "}
            <strong>{formatElapsed(track.totalElapsedMs)}</strong>
          </p>
          <ol className="mt-3 space-y-2 text-sm">
            {track.segments.map((segment) => (
              <li key={`${segment.fromLabel}-${segment.toLabel}`}>
                {segment.fromLabel} → {segment.toLabel}: {formatDistance(segment.distanceMeters)} ·{" "}
                {formatElapsed(segment.elapsedMs)}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="text-sm text-ink-secondary mt-3">Aún no hay avistamientos para trazar el recorrido.</p>
      )}
    </div>
  );
}
