import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Place } from "../types/place";

interface MyPlacesDB extends DBSchema {
  places: {
    key: string;
    value: Place;
    indexes: { "by-updatedAt": number };
  };
}

const DB_NAME = "my-places-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<MyPlacesDB>> | null = null;

function getDb(): Promise<IDBPDatabase<MyPlacesDB>> {
  if (!dbPromise) {
    dbPromise = openDB<MyPlacesDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore("places", { keyPath: "id" });
        store.createIndex("by-updatedAt", "updatedAt");
      },
    });
  }
  return dbPromise;
}

export async function getAllPlaces(): Promise<Place[]> {
  const db = await getDb();
  return db.getAll("places");
}

export async function getPlace(id: string): Promise<Place | undefined> {
  const db = await getDb();
  return db.get("places", id);
}

export async function putPlace(place: Place): Promise<void> {
  const db = await getDb();
  await db.put("places", place);
}

export async function deletePlace(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("places", id);
}
