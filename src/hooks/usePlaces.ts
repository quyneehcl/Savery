import { useCallback, useEffect, useState } from "react";
import { deletePlace, getAllPlaces, putPlace } from "../db/database";
import type { Place } from "../types/place";

export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const all = await getAllPlaces();
    setPlaces(all.sort((a, b) => b.updatedAt - a.updatedAt));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const savePlace = useCallback(
    async (place: Place) => {
      await putPlace(place);
      await refresh();
    },
    [refresh],
  );

  const removePlace = useCallback(
    async (id: string) => {
      await deletePlace(id);
      await refresh();
    },
    [refresh],
  );

  return { places, loading, refresh, savePlace, removePlace };
}
