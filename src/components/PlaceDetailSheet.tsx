import type { Place } from "../types/place";
import { STATUS_LABELS } from "../types/place";
import { categoryEmoji, categoryLabel } from "../utils/category";
import type { GeoPosition } from "../hooks/useGeolocation";
import { formatDistance, haversineDistanceKm } from "../utils/geo";

interface PlaceDetailSheetProps {
  place: Place;
  userPosition: GeoPosition | null;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function PlaceDetailSheet({ place, userPosition, onEdit, onDelete, onClose }: PlaceDetailSheetProps) {
  const distanceKm = userPosition
    ? haversineDistanceKm(userPosition.lat, userPosition.lng, place.lat, place.lng)
    : null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-neutral-300" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-lg text-neutral-600 shadow"
        >
          ×
        </button>

        {place.photoDataUrl && (
          <img src={place.photoDataUrl} alt={place.name} className="mt-3 h-48 w-full object-cover" />
        )}

        <div className="px-4 py-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">{place.name}</h2>
              <p className="mt-0.5 text-sm text-neutral-500">
                {categoryEmoji(place.category)} {categoryLabel(place.category)}
                {place.district ? ` · ${place.district}` : ""}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">
              {STATUS_LABELS[place.status]}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-neutral-600">
            {distanceKm != null && <span>📍 {formatDistance(distanceKm)}</span>}
            {place.personalRating && <span className="text-amber-500">{"★".repeat(place.personalRating)}</span>}
          </div>

          {place.address && <p className="mt-3 text-sm text-neutral-700">{place.address}</p>}

          {place.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {place.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {place.notes && (
            <p className="mt-3 whitespace-pre-wrap rounded-lg bg-neutral-50 p-3 text-sm text-neutral-700">
              {place.notes}
            </p>
          )}

          <p className="mt-3 text-xs text-neutral-400">
            Toạ độ: {place.lat.toFixed(6)}, {place.lng.toFixed(6)}
          </p>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="flex-1 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white active:bg-teal-700"
            >
              ✏️ Sửa
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="flex-1 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-semibold text-red-600 active:bg-red-100"
            >
              🗑️ Xoá
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
