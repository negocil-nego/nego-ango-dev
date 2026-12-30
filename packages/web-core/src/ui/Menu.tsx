"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/** Aspecto de cada opção, para ligações e botões. */
export const menuItemClass =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-accent-soft aria-[current=true]:font-semibold";

interface MenuProps {
  /** O que se vê no botão. */
  trigger: ReactNode;
  /** Nome para leitores de ecrã, quando o botão só tem um ícone. */
  label?: string;
  align?: "left" | "right";
  /** Aspecto do botão, em vez do normal. */
  triggerClass?: string;
  children: ReactNode;
}

const plainTrigger =
  "flex h-9 max-w-full items-center gap-2 rounded-md px-2.5 text-sm hover:bg-accent-soft aria-expanded:bg-accent-soft";

/** Botão que abre uma lista de opções. Fecha ao escolher, ao clicar fora e com Escape. */
export function Menu({
  trigger,
  label,
  align = "left",
  triggerClass = plainTrigger,
  children,
}: MenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // Na fase de captura, porque o quadro do editor não deixa passar os cliques.
    document.addEventListener("pointerdown", closeOutside, true);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside, true);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative min-w-0">
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={triggerClass}
      >
        {trigger}
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className={`absolute top-full z-20 mt-1 max-h-[80dvh] w-64 overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-lg ${align === "right" ? "right-0" : "left-0"}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
