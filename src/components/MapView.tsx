import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, CircleMarker, useMap } from "react-leaflet";
import type { Place } from "../types/place";
import type { GeoPosition } from "../hooks/useGeolocation";
import { placeMarkerIcon } from "../utils/markerIcon";

const HANOI_CENTER: [number, number] = [21.0278, 105.8342];

interface MapViewProps {
  places: Place[];
  userPosition: GeoPosition | null;
  onSelectPlace: (place: Place) => void;
}

function FitBounds({ places, userPosition }: { places: Place[]; userPosition: GeoPosition | null }) {
  const map = useMap();
  const didFit = useRef(false);

  useEffect(() => {
    if (didFit.current) return;
    const points: [number, number][] = places.map((p) => [p.lat, p.lng]);
    if (userPosition) points.push([userPosition.lat, userPosition.lng]);
    if (points.length === 0) return;
    didFit.current = true;
    if (points.length === 1) {
      map.setView(points[0], 15);
    } else {
      map.fitBounds(points, { padding: [40, 40], maxZoom: 16 });
    }
  }, [places, userPosition, map]);

  return null;
}

export default function MapView({ places, userPosition, onSelectPlace }: MapViewProps) {
  const initialCenter = useMemo<[number, number]>(() => {
    if (userPosition) return [userPosition.lat, userPosition.lng];
    if (places[0]) return [places[0].lat, places[0].lng];
    return HANOI_CENTER;
  }, [places, userPosition]);

  return (
    <MapContainer center={initialCenter} zoom={13} className="absolute inset-0">

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <FitBounds places={places} userPosition={userPosition} />
      {userPosition && (
        <CircleMarker
          center={[userPosition.lat, userPosition.lng]}
          radius={8}
          pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 0.9, weight: 2 }}
        />
      )}
      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.lat, place.lng]}
          icon={placeMarkerIcon(place.category)}
          eventHandlers={{ click: () => onSelectPlace(place) }}
        />
      ))}
    </MapContainer>
  );
}
