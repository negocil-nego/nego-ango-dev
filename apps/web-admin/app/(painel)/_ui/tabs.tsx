"use client";

interface TabsProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  /** Quantos registos há em cada opção. */
  counts?: Partial<Record<T, number>>;
  onChange: (value: T) => void;
}

/** Escolha de uma opção entre poucas, sempre à vista. */
export function Tabs<T extends string>({ label, options, value, counts, onChange }: TabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex max-w-full overflow-x-auto rounded-full border border-line bg-surface p-1 [scrollbar-width:none]"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm text-muted transition hover:text-ink aria-pressed:bg-ink aria-pressed:text-surface"
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {counts?.[option.value] !== undefined && (
            <span className="text-xs tabular-nums opacity-70">{counts[option.value]}</span>
          )}
        </button>
      ))}
    </div>
  );
}
