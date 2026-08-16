import type { Place } from "../types/place";
import { STATUS_LABELS } from "../types/place";
import { categoryEmoji, categoryLabel } from "../utils/category";
import { formatDistance } from "../utils/geo";

interface PlaceCardProps {
  place: Place;
  distanceKm: number | null;
  onClick: () => void;
}

export default function PlaceCard({ place, distanceKm, onClick }: PlaceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left shadow-sm active:scale-[0.99] active:bg-neutral-50"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-teal-50 text-2xl">
        {place.photoDataUrl ? (
          <img src={place.photoDataUrl} alt={place.name} className="h-full w-full object-cover" />
        ) : (
          <span>{categoryEmoji(place.category)}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-base font-semibold text-neutral-900">{place.name}</h3>
          {place.status === "visited" && (
            <span className="shrink-0 text-teal-600" title="Đã đi">
              ✓
            </span>
          )}
        </div>
        <p className="truncate text-sm text-neutral-500">
          {categoryLabel(place.category)}
          {place.district ? ` · ${place.district}` : ""}
        </p>
        {place.tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {place.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1 text-right">
        {distanceKm != null && (
          <span className="text-sm font-medium text-teal-700">{formatDistance(distanceKm)}</span>
        )}
        {place.personalRating && (
          <span className="text-xs text-amber-500">{"★".repeat(place.personalRating)}</span>
        )}
        <span className="text-xs text-neutral-400">{STATUS_LABELS[place.status]}</span>
      </div>
    </button>
  );
}
