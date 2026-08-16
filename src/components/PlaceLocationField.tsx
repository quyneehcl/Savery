import { useEffect, useState } from "react";
import { useGeolocation } from "../hooks/useGeolocation";
import LocationPickerMap from "./LocationPickerMap";

interface PlaceLocationFieldProps {
  lat: number | null;
  lng: number | null;
  onPick: (lat: number, lng: number) => void;
}

type Mode = "idle" | "map" | "manual";

export default function PlaceLocationField({ lat, lng, onPick }: PlaceLocationFieldProps) {
  const [mode, setMode] = useState<Mode>("idle");
  const [manualLat, setManualLat] = useState(lat != null ? String(lat) : "");
  const [manualLng, setManualLng] = useState(lng != null ? String(lng) : "");
  const geo = useGeolocation();

  useEffect(() => {
    if (geo.position) {
      onPick(geo.position.lat, geo.position.lng);
      setMode("idle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.position]);

  useEffect(() => {
    setManualLat(lat != null ? String(lat) : "");
    setManualLng(lng != null ? String(lng) : "");
  }, [lat, lng]);

  function applyManual() {
    const parsedLat = Number(manualLat);
    const parsedLng = Number(manualLng);
    if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && Math.abs(parsedLat) <= 90 && Math.abs(parsedLng) <= 180) {
      onPick(parsedLat, parsedLng);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={geo.requestPosition}
          disabled={geo.loading}
          className="flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 disabled:opacity-50"
        >
          {geo.loading ? "Đang định vị…" : "📡 Dùng GPS hiện tại"}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "map" ? "idle" : "map")}
          className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
            mode === "map" ? "border-teal-600 bg-teal-50 text-teal-700" : "border-neutral-300 bg-white text-neutral-700"
          }`}
        >
          🗺️ Chọn trên bản đồ
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "manual" ? "idle" : "manual")}
          className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
            mode === "manual" ? "border-teal-600 bg-teal-50 text-teal-700" : "border-neutral-300 bg-white text-neutral-700"
          }`}
        >
          ⌨️ Nhập tay
        </button>
      </div>

      {geo.error && <p className="text-xs text-red-500">{geo.error}</p>}

      {lat != null && lng != null ? (
        <p className="text-xs text-neutral-500">
          Toạ độ: {lat.toFixed(6)}, {lng.toFixed(6)}
        </p>
      ) : (
        <p className="text-xs text-amber-600">Chưa có vị trí — hãy chọn một cách ở trên.</p>
      )}

      {mode === "map" && (
        <div className="relative h-64 w-full overflow-hidden rounded-xl border border-neutral-200">
          <LocationPickerMap lat={lat} lng={lng} onPick={onPick} />
          <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
            Chạm vào bản đồ để chọn vị trí
          </p>
        </div>
      )}

      {mode === "manual" && (
        <div className="flex gap-2">
          <input
            type="number"
            step="any"
            placeholder="Vĩ độ (lat)"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            onBlur={applyManual}
            className="w-1/2 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            step="any"
            placeholder="Kinh độ (lng)"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            onBlur={applyManual}
            className="w-1/2 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      )}
    </div>
  );
}
