import { useMemo } from "react";
import type { Place } from "../types/place";
import type { GeoPosition } from "../hooks/useGeolocation";
import { haversineDistanceKm } from "../utils/geo";
import PlaceCard from "./PlaceCard";

interface ListViewProps {
  places: Place[];
  userPosition: GeoPosition | null;
  onSelectPlace: (place: Place) => void;
}

export default function ListView({ places, userPosition, onSelectPlace }: ListViewProps) {
  const sorted = useMemo(() => {
    if (!userPosition) return places;
    return [...places].sort((a, b) => {
      const da = haversineDistanceKm(userPosition.lat, userPosition.lng, a.lat, a.lng);
      const db = haversineDistanceKm(userPosition.lat, userPosition.lng, b.lat, b.lng);
      return da - db;
    });
  }, [places, userPosition]);

  if (sorted.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-neutral-400">
        <span className="text-4xl">🗒️</span>
        <p className="text-sm">Chưa có địa điểm nào. Nhấn nút + để thêm địa điểm đầu tiên của bạn.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 p-3">
      {sorted.map((place) => (
        <PlaceCard
          key={place.id}
          place={place}
          distanceKm={
            userPosition ? haversineDistanceKm(userPosition.lat, userPosition.lng, place.lat, place.lng) : null
          }
          onClick={() => onSelectPlace(place)}
        />
      ))}
    </div>
  );
}
