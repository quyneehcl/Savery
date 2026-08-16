import { DEFAULT_CATEGORIES, type PlaceCategory } from "../types/place";

export function categoryEmoji(category: PlaceCategory): string {
  return DEFAULT_CATEGORIES.find((c) => c.value === category)?.emoji ?? "📍";
}

export function categoryLabel(category: PlaceCategory): string {
  return DEFAULT_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
