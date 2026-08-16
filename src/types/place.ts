export type PlaceCategory = "cafe" | "restaurant" | "photobooth" | "other" | string;

export type PlaceStatus = "visited" | "want_to_go";

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  address?: string;
  district?: string;
  tags: string[];
  personalRating?: 1 | 2 | 3 | 4 | 5;
  status: PlaceStatus;
  notes?: string;
  photoDataUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export const DEFAULT_CATEGORIES: { value: PlaceCategory; label: string; emoji: string }[] = [
  { value: "cafe", label: "Cafe", emoji: "☕" },
  { value: "restaurant", label: "Nhà hàng", emoji: "🍜" },
  { value: "photobooth", label: "Photobooth", emoji: "📸" },
  { value: "other", label: "Khác", emoji: "📍" },
];

export const STATUS_LABELS: Record<PlaceStatus, string> = {
  visited: "Đã đi",
  want_to_go: "Muốn đi",
};
