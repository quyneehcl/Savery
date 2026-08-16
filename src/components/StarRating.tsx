interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
}

export default function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(value === n ? 0 : n)}
          className="text-2xl leading-none"
          aria-label={`${n} sao`}
        >
          <span className={n <= value ? "text-amber-400" : "text-neutral-300"}>★</span>
        </button>
      ))}
    </div>
  );
}
