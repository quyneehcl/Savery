import type { Place, PlaceStatus } from "../types/place";
import { haversineDistanceKm } from "./geo";

export interface PlaceFilters {
  category: string | null;
  district: string | null;
  tag: string | null;
  status: PlaceStatus | null;
  radiusKm: number | null;
}

export const EMPTY_FILTERS: PlaceFilters = {
  category: null,
  district: null,
  tag: null,
  status: null,
  radiusKm: null,
};

export function applyFilters(
  places: Place[],
  filters: PlaceFilters,
  origin: { lat: number; lng: number } | null,
): Place[] {
  return places.filter((p) => {
    if (filters.category && p.category !== filters.category) return false;
    if (filters.district && p.district !== filters.district) return false;
    if (filters.tag && !p.tags.includes(filters.tag)) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.radiusKm && origin) {
      const d = haversineDistanceKm(origin.lat, origin.lng, p.lat, p.lng);
      if (d > filters.radiusKm) return false;
    }
    return true;
  });
}

export function collectDistricts(places: Place[]): string[] {
  const set = new Set<string>();
  for (const p of places) {
    if (p.district) set.add(p.district);
  }
  return Array.from(set).sort();
}

export function collectTags(places: Place[]): string[] {
  const set = new Set<string>();
  for (const p of places) {
    for (const t of p.tags) set.add(t);
  }
  return Array.from(set).sort();
}

export function collectCategories(places: Place[]): string[] {
  const set = new Set<string>();
  for (const p of places) set.add(p.category);
  return Array.from(set).sort();
}
