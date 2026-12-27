import { formatSightingDateTime } from "@/lib/datetime";

type SightingItem = {
  id: string;
  photoPath: string;
  comment: string;
  createdAt: Date | string;
};

export function SightingList({ sightings }: { sightings: SightingItem[] }) {
  if (sightings.length === 0) {
    return <p className="text-sm text-ink-secondary mt-3">Aún no hay avistamientos.</p>;
  }

  return (
    <ul className="mt-3 space-y-3">
      {sightings.map((sighting) => (
        <li key={sighting.id} className="sighting-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sighting.photoPath} alt="Avistamiento" className="sighting-photo" />
          <div className="min-w-0">
            <p className="text-sm font-semibold">{formatSightingDateTime(sighting.createdAt)}</p>
            <p className="text-sm mt-1 break-words">{sighting.comment}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
