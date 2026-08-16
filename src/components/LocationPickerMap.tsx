import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import { crosshairIcon } from "../utils/markerIcon";

const HANOI_CENTER: [number, number] = [21.0278, 105.8342];

interface LocationPickerMapProps {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterOnPick({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lng != null) {
      map.setView([lat, lng], Math.max(map.getZoom(), 15));
    }
  }, [lat, lng, map]);
  return null;
}

export default function LocationPickerMap({ lat, lng, onPick }: LocationPickerMapProps) {
  const center: [number, number] = lat != null && lng != null ? [lat, lng] : HANOI_CENTER;

  return (
    <MapContainer center={center} zoom={lat != null ? 15 : 12} className="absolute inset-0">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <ClickHandler onPick={onPick} />
      <RecenterOnPick lat={lat} lng={lng} />
      {lat != null && lng != null && <Marker position={[lat, lng]} icon={crosshairIcon()} />}
    </MapContainer>
  );
}
