"use client";

import { Icon, Menu, menuItemClass } from "@nego-ango/web-core";

interface FilterChipProps<T> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  /** O valor que não filtra nada. */
  none: T;
  onChange: (value: T) => void;
}

/** Um filtro em forma de cápsula. Com uma opção escolhida, mostra-a e ganha um botão para a retirar. */
export function FilterChip<T extends string | number>(props: FilterChipProps<T>) {
  const { label, options, value, none, onChange } = props;
  const chosen = options.find((option) => option.value === value);
  const shape = `flex h-8 max-w-60 items-center gap-1.5 border text-sm transition ${chosen ? "rounded-l-full border-r-0 border-accent bg-accent-soft pl-3 pr-1 font-medium" : "rounded-full border-line bg-paper pl-2 pr-3 text-muted hover:text-ink"}`;
  return (
    <div className="flex min-w-0">
      <Menu
        triggerClass={shape}
        trigger={
          <>
            {!chosen && <Icon name="add" className="size-4" />}
            <span className="truncate">{chosen ? `${label}: ${chosen.label}` : label}</span>
          </>
        }
      >
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-current={option.value === value ? "true" : undefined}
            className={menuItemClass}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </Menu>
      {chosen && (
        <button
          type="button"
          title="Retirar filtro"
          aria-label={`Retirar filtro ${label}`}
          onClick={() => onChange(none)}
          className="flex h-8 items-center rounded-r-full border border-l-0 border-accent bg-accent-soft pl-1 pr-2.5"
        >
          <Icon name="close" className="size-3.5" />
        </button>
      )}
    </div>
  );
}
