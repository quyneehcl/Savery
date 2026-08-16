import L from "leaflet";
import { categoryEmoji } from "./category";
import type { PlaceCategory } from "../types/place";

const iconCache = new Map<string, L.DivIcon>();

export function placeMarkerIcon(category: PlaceCategory, highlighted = false): L.DivIcon {
  const key = `${category}:${highlighted}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const size = highlighted ? 40 : 32;
  const icon = L.divIcon({
    className: "my-places-pin",
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;
      background:${highlighted ? "#0f766e" : "#0d9488"};
      transform:rotate(-45deg);
      display:flex;align-items:center;justify-content:center;
      border:2px solid white;
    "><span style="transform:rotate(45deg);font-size:${size * 0.5}px;line-height:1;">${categoryEmoji(
      category,
    )}</span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
  iconCache.set(key, icon);
  return icon;
}

export function crosshairIcon(): L.DivIcon {
  return L.divIcon({
    className: "my-places-pin",
    html: `<div style="
      width:36px;height:36px;border-radius:50% 50% 50% 0;
      background:#dc2626;transform:rotate(-45deg);
      display:flex;align-items:center;justify-content:center;
      border:2px solid white;
    "><span style="transform:rotate(45deg);font-size:18px;">📍</span></div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}
