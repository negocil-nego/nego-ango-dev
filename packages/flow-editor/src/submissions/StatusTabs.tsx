"use client";

import type { Filters } from "./filters";
import { statuses } from "./statuses";

const options = [
  { value: "" as const, label: "Todas" },
  ...statuses.map(({ value, plural }) => ({ value, label: plural })),
];

interface StatusTabsProps {
  value: Filters["status"];
  onChange: (status: Filters["status"]) => void;
}

/** Os estados por cima da tabela, com um traço por baixo do escolhido. */
export function StatusTabs({ value, onChange }: StatusTabsProps) {
  return (
    <div
      role="group"
      aria-label="Estado"
      className="flex gap-6 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:gap-8 sm:px-6"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="shrink-0 border-b-2 border-transparent pb-3 pt-1 text-sm font-medium text-muted transition -outline-offset-2 hover:text-ink aria-pressed:border-accent aria-pressed:text-ink"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
