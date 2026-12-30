"use client";

import { useSyncExternalStore } from "react";

export type View = "board" | "table";

const listeners = new Set<() => void>();
const chosen = new Map<string, View>();

function read(page: string): View {
  const known = chosen.get(page);
  if (known) return known;
  let view: View = "board";
  try {
    if (localStorage.getItem(`ovikele-vista-${page}`) === "table") view = "table";
  } catch {
    // Sem armazenamento, a escolha dura até fechar a página.
  }
  chosen.set(page, view);
  return view;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Quadro ou tabela. A escolha fica guardada no browser, uma por página. */
export function useView(page: string) {
  const view = useSyncExternalStore(subscribe, () => read(page), () => "board" as const);
  function setView(next: View) {
    chosen.set(page, next);
    try {
      localStorage.setItem(`ovikele-vista-${page}`, next);
    } catch {
      // Ver acima.
    }
    listeners.forEach((listener) => listener());
  }
  return [view, setView] as const;
}
