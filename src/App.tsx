import { useEffect, useMemo, useState } from "react";
import { usePlaces } from "./hooks/usePlaces";
import { useGeolocation } from "./hooks/useGeolocation";
import type { Place } from "./types/place";
import { applyFilters, collectCategories, collectDistricts, collectTags, EMPTY_FILTERS } from "./utils/filters";
import ListView from "./components/ListView";
import MapView from "./components/MapView";
import FilterBar from "./components/FilterBar";
import PlaceFormSheet from "./components/PlaceFormSheet";
import PlaceDetailSheet from "./components/PlaceDetailSheet";

type Tab = "list" | "map";

export default function App() {
  const { places, loading, savePlace, removePlace } = usePlaces();
  const geo = useGeolocation();
  const [tab, setTab] = useState<Tab>("list");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [editingPlace, setEditingPlace] = useState<Place | null | "new">(null);

  useEffect(() => {
    geo.requestPosition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPlaces = useMemo(
    () => applyFilters(places, filters, geo.position),
    [places, filters, geo.position],
  );

  const categories = useMemo(() => collectCategories(places), [places]);
  const districts = useMemo(() => collectDistricts(places), [places]);
  const tags = useMemo(() => collectTags(places), [places]);

  async function handleSave(place: Place) {
    await savePlace(place);
    setEditingPlace(null);
    setSelectedPlace(null);
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Xoá địa điểm này?")) return;
    await removePlace(id);
    setSelectedPlace(null);
  }

  return (
    <div className="fixed inset-0 flex flex-col overscroll-none bg-neutral-50">
      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 pt-safe">
        <h1 className="text-lg font-bold text-neutral-900">My Places</h1>
        <div className="flex overflow-hidden rounded-full border border-neutral-200 text-sm">
          <button
            type="button"
            onClick={() => setTab("list")}
            className={`px-3 py-1.5 font-medium ${tab === "list" ? "bg-teal-600 text-white" : "bg-white text-neutral-600"}`}
          >
            Danh sách
          </button>
          <button
            type="button"
            onClick={() => setTab("map")}
            className={`px-3 py-1.5 font-medium ${tab === "map" ? "bg-teal-600 text-white" : "bg-white text-neutral-600"}`}
          >
            Bản đồ
          </button>
        </div>
      </header>

      <div className="border-b border-neutral-200 bg-white">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          categories={categories}
          districts={districts}
          tags={tags}
          hasUserPosition={!!geo.position}
          onRequestLocation={geo.requestPosition}
        />
      </div>

      <main className="relative flex-1 overflow-hidden">
        {loading ? (
          <div className="flex h-full items-center justify-center text-neutral-400">Đang tải…</div>
        ) : tab === "list" ? (
          <div className="h-full overflow-y-auto">
            <ListView places={filteredPlaces} userPosition={geo.position} onSelectPlace={setSelectedPlace} />
          </div>
        ) : (
          <MapView places={filteredPlaces} userPosition={geo.position} onSelectPlace={setSelectedPlace} />
        )}

        <button
          type="button"
          onClick={() => setEditingPlace("new")}
          aria-label="Thêm địa điểm"
          className="absolute bottom-5 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-teal-600 text-3xl text-white shadow-lg active:bg-teal-700"
        >
          +
        </button>
      </main>

      {selectedPlace && (
        <PlaceDetailSheet
          place={selectedPlace}
          userPosition={geo.position}
          onEdit={() => setEditingPlace(selectedPlace)}
          onDelete={() => handleDelete(selectedPlace.id)}
          onClose={() => setSelectedPlace(null)}
        />
      )}

      {editingPlace && (
        <PlaceFormSheet
          place={editingPlace === "new" ? null : editingPlace}
          existingCategories={categories}
          onSave={handleSave}
          onClose={() => setEditingPlace(null)}
        />
      )}
    </div>
  );
}
