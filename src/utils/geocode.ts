const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const MIN_INTERVAL_MS = 1100;

let lastRequestAt = 0;
let queue: Promise<unknown> = Promise.resolve();

/** Serializes and throttles calls so we never exceed ~1 request/sec to Nominatim. */
function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = MIN_INTERVAL_MS - (Date.now() - lastRequestAt);
    if (wait > 0) {
      await new Promise((r) => setTimeout(r, wait));
    }
    lastRequestAt = Date.now();
    return fn();
  });
  // Keep the queue alive even if this call rejects.
  queue = run.catch(() => undefined);
  return run;
}

export interface ReverseGeocodeResult {
  address: string;
  district?: string;
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<ReverseGeocodeResult> {
  return throttled(async () => {
    const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      throw new Error(`Nominatim lỗi: ${res.status}`);
    }
    const data = await res.json();
    const addr = data.address ?? {};
    const district: string | undefined =
      addr.city_district ?? addr.district ?? addr.suburb ?? addr.county ?? addr.town;
    const address: string = data.display_name ?? "";
    return { address, district };
  });
}
