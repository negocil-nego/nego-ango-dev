"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@nego-ango/web-core";

interface SearchFieldProps {
  label: string;
  onSearch: (text: string) => void;
}

/** Procura enquanto se escreve, mas só depois de uma pausa, para não fazer um pedido por letra. */
export function SearchField({ label, onSearch }: SearchFieldProps) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <label className="flex h-10 w-full items-center gap-2 rounded-full border border-line bg-paper px-4 text-muted focus-within:border-link @2xl:w-72">
      <Icon name="search" className="size-4" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="w-full bg-transparent text-sm text-ink outline-none! placeholder:text-muted"
        onChange={(event) => {
          const text = event.target.value.trim();
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(text), 300);
        }}
      />
    </label>
  );
}
