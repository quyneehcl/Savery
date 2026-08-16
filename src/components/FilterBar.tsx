import type { PlaceStatus } from "../types/place";
import { STATUS_LABELS } from "../types/place";
import { categoryEmoji, categoryLabel } from "../utils/category";
import type { PlaceFilters } from "../utils/filters";

interface FilterBarProps {
  filters: PlaceFilters;
  onChange: (filters: PlaceFilters) => void;
  categories: string[];
  districts: string[];
  tags: string[];
  hasUserPosition: boolean;
  onRequestLocation: () => void;
}

const RADIUS_OPTIONS = [1, 3, 5];

function Select({
  value,
  onChange,
  children,
  active,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  active: boolean;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
        active ? "border-teal-600 bg-teal-50 text-teal-700" : "border-neutral-200 bg-white text-neutral-600"
      }`}
    >
      {children}
    </select>
  );
}

export default function FilterBar({
  filters,
  onChange,
  categories,
  districts,
  tags,
  hasUserPosition,
  onRequestLocation,
}: FilterBarProps) {
  const activeCount = [filters.category, filters.district, filters.tag, filters.status, filters.radiusKm].filter(
    Boolean,
  ).length;

  return (
    <div className="flex items-center gap-2 overflow-x-auto px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {activeCount > 0 && (
        <button
          type="button"
          onClick={() => onChange({ category: null, district: null, tag: null, status: null, radiusKm: null })}
          className="shrink-0 rounded-full bg-neutral-800 px-3 py-1.5 text-sm text-white"
        >
          Xoá lọc ({activeCount})
        </button>
      )}

      <Select
        value={filters.status ?? ""}
        active={!!filters.status}
        onChange={(v) => onChange({ ...filters, status: (v || null) as PlaceStatus | null })}
      >
        <option value="">Trạng thái</option>
        {(Object.keys(STATUS_LABELS) as PlaceStatus[]).map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </Select>

      <Select
        value={filters.category ?? ""}
        active={!!filters.category}
        onChange={(v) => onChange({ ...filters, category: v || null })}
      >
        <option value="">Loại</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {categoryEmoji(c)} {categoryLabel(c)}
          </option>
        ))}
      </Select>

      {districts.length > 0 && (
        <Select
          value={filters.district ?? ""}
          active={!!filters.district}
          onChange={(v) => onChange({ ...filters, district: v || null })}
        >
          <option value="">Quận/huyện</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
      )}

      {tags.length > 0 && (
        <Select value={filters.tag ?? ""} active={!!filters.tag} onChange={(v) => onChange({ ...filters, tag: v || null })}>
          <option value="">Tag</option>
          {tags.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </Select>
      )}

      {hasUserPosition ? (
        <Select
          value={filters.radiusKm ? String(filters.radiusKm) : ""}
          active={!!filters.radiusKm}
          onChange={(v) => onChange({ ...filters, radiusKm: v ? Number(v) : null })}
        >
          <option value="">Bán kính</option>
          {RADIUS_OPTIONS.map((r) => (
            <option key={r} value={r}>
              Trong {r} km
            </option>
          ))}
        </Select>
      ) : (
        <button
          type="button"
          onClick={onRequestLocation}
          className="shrink-0 rounded-full border border-dashed border-neutral-300 px-3 py-1.5 text-sm text-neutral-500"
        >
          📍 Lấy vị trí để lọc bán kính
        </button>
      )}
    </div>
  );
}
