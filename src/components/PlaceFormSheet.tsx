import { useEffect, useRef, useState } from "react";
import type { Place, PlaceStatus } from "../types/place";
import { DEFAULT_CATEGORIES, STATUS_LABELS } from "../types/place";
import { reverseGeocode } from "../utils/geocode";
import { resizeImageToDataUrl } from "../utils/image";
import PlaceLocationField from "./PlaceLocationField";
import StarRating from "./StarRating";

interface PlaceFormSheetProps {
  place: Place | null;
  existingCategories: string[];
  onSave: (place: Place) => void;
  onClose: () => void;
}

function newPlaceDraft(): Place {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    name: "",
    category: "cafe",
    lat: 0,
    lng: 0,
    address: "",
    district: "",
    tags: [],
    status: "want_to_go",
    notes: "",
    createdAt: now,
    updatedAt: now,
  };
}

export default function PlaceFormSheet({ place, existingCategories, onSave, onClose }: PlaceFormSheetProps) {
  const isEditing = !!place;
  const [draft, setDraft] = useState<Place>(() => place ?? newPlaceDraft());
  const [hasLocation, setHasLocation] = useState(!!place);
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [geocodeStatus, setGeocodeStatus] = useState<"idle" | "loading" | "error">("idle");
  const addressTouched = useRef(isEditing);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoryOptions = Array.from(new Set([...DEFAULT_CATEGORIES.map((c) => c.value), ...existingCategories]));

  useEffect(() => {
    if (!hasLocation || addressTouched.current) return;
    let cancelled = false;
    setGeocodeStatus("loading");
    reverseGeocode(draft.lat, draft.lng)
      .then((res) => {
        if (cancelled) return;
        setDraft((d) => ({ ...d, address: res.address, district: res.district ?? d.district }));
        setGeocodeStatus("idle");
      })
      .catch(() => {
        if (cancelled) return;
        setGeocodeStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.lat, draft.lng, hasLocation]);

  function handlePick(lat: number, lng: number) {
    addressTouched.current = false;
    setHasLocation(true);
    setDraft((d) => ({ ...d, lat, lng }));
  }

  function handleAddressEdit(field: "address" | "district", value: string) {
    addressTouched.current = true;
    setDraft((d) => ({ ...d, [field]: value }));
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setDraft((d) => ({ ...d, photoDataUrl: dataUrl }));
    } catch {
      // ignore unreadable image
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function addTag() {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !draft.tags.includes(t)) {
      setDraft((d) => ({ ...d, tags: [...d.tags, t] }));
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setDraft((d) => ({ ...d, tags: d.tags.filter((t) => t !== tag) }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim() || !hasLocation) return;
    onSave({ ...draft, name: draft.name.trim(), updatedAt: Date.now() });
  }

  const canSubmit = draft.name.trim().length > 0 && hasLocation;

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white">
      <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 pt-safe">
        <button type="button" onClick={onClose} className="text-neutral-500">
          Huỷ
        </button>
        <h2 className="text-base font-semibold text-neutral-900">{isEditing ? "Sửa địa điểm" : "Thêm địa điểm"}</h2>
        <button
          type="submit"
          form="place-form"
          disabled={!canSubmit}
          className="font-semibold text-teal-600 disabled:text-neutral-300"
        >
          Lưu
        </button>
      </header>

      <form id="place-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-5 pb-24">
          {/* Photo */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Ảnh</label>
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100 text-3xl">
                {draft.photoDataUrl ? (
                  <img src={draft.photoDataUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span>🖼️</span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="cursor-pointer rounded-full border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700">
                  Chọn ảnh
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                {draft.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, photoDataUrl: undefined }))}
                    className="text-sm text-red-500"
                  >
                    Xoá ảnh
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Tên địa điểm *</label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="VD: Cafe Ông Bầu"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-base"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Loại</label>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((c) => {
                const def = DEFAULT_CATEGORIES.find((dc) => dc.value === c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, category: c }))}
                    className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                      draft.category === c
                        ? "border-teal-600 bg-teal-50 text-teal-700"
                        : "border-neutral-300 bg-white text-neutral-700"
                    }`}
                  >
                    {def ? `${def.emoji} ${def.label}` : `📍 ${c}`}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                placeholder="Loại khác…"
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  const v = customCategoryInput.trim();
                  if (v) {
                    setDraft((d) => ({ ...d, category: v }));
                    setCustomCategoryInput("");
                  }
                }}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700"
              >
                Dùng
              </button>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Trạng thái</label>
            <div className="flex gap-2">
              {(Object.keys(STATUS_LABELS) as PlaceStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, status: s }))}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                    draft.status === s
                      ? "border-teal-600 bg-teal-50 text-teal-700"
                      : "border-neutral-300 bg-white text-neutral-700"
                  }`}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Vị trí *</label>
            <PlaceLocationField lat={hasLocation ? draft.lat : null} lng={hasLocation ? draft.lng : null} onPick={handlePick} />
          </div>

          {/* Address / district */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-sm font-medium text-neutral-700">Địa chỉ</label>
              {geocodeStatus === "loading" && <span className="text-xs text-neutral-400">Đang dò địa chỉ…</span>}
              {geocodeStatus === "error" && <span className="text-xs text-red-500">Không dò được, nhập tay nhé</span>}
            </div>
            <input
              type="text"
              value={draft.address ?? ""}
              onChange={(e) => handleAddressEdit("address", e.target.value)}
              placeholder="Số nhà, đường…"
              className="mb-2 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={draft.district ?? ""}
              onChange={(e) => handleAddressEdit("district", e.target.value)}
              placeholder="Quận/huyện"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Tags</label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {draft.tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700"
                >
                  #{tag}
                  <button type="button" onClick={() => removeTag(tag)} className="text-neutral-400">
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Nhập tag rồi Enter"
                className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addTag}
                className="rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700"
              >
                Thêm
              </button>
            </div>
          </div>

          {/* Rating */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Đánh giá cá nhân</label>
            <StarRating
              value={draft.personalRating ?? 0}
              onChange={(v) =>
                setDraft((d) => ({ ...d, personalRating: (v || undefined) as Place["personalRating"] }))
              }
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-sm font-medium text-neutral-700">Ghi chú</label>
            <textarea
              value={draft.notes ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
              rows={4}
              placeholder="Món ngon, giá cả, lưu ý…"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
