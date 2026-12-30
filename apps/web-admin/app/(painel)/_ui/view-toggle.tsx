"use client";

import { Icon } from "@nego-ango/web-core";
import type { View } from "./use-view";

const views = [
  { value: "board", label: "Quadro", icon: "projects" },
  { value: "table", label: "Tabela", icon: "table" },
] as const;

export function ViewToggle({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="Apresentação" className="flex rounded-full border border-line bg-surface p-1">
      {views.map(({ value, label, icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className="flex h-8 items-center gap-1.5 rounded-full px-3 text-sm text-muted transition hover:text-ink aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-accent-ink"
        >
          <Icon name={icon} className="size-4" />
          {label}
        </button>
      ))}
    </div>
  );
}
