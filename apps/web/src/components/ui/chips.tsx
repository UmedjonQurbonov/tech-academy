interface FilterChipsProps {
  label: string;
  /** Text of the first chip, which removes the filter. */
  all: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

/** One choice out of a few. On narrow screens the row scrolls sideways. */
export function FilterChips({ label, all, options, value, onChange }: FilterChipsProps) {
  return (
    <div role="group" aria-label={label} className="-mx-1 overflow-x-auto p-1">
      <div className="flex w-max gap-2 lg:w-auto lg:flex-wrap">
        {[{ value: '', label: all }, ...options].map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className="min-h-11 cursor-pointer rounded-full border border-field bg-white px-4 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:border-primary hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
