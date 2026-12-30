"use client";

import { useSyncExternalStore } from "react";

/** Guarda o modo escolhido e avisa os componentes que dependem dele. */
export const themeKey = "nego-ango-tema";

const listeners = new Set<() => void>();
let dark: boolean | undefined;

function isDark() {
  if (dark === undefined) {
    try {
      dark = localStorage.getItem(themeKey) === "dark";
    } catch {
      dark = false;
    }
  }
  return dark;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** No servidor não se sabe a escolha da pessoa, por isso começa em claro. */
export function useDark() {
  return useSyncExternalStore(subscribe, isDark, () => false);
}

export function setDark(next: boolean) {
  dark = next;
  try {
    localStorage.setItem(themeKey, next ? "dark" : "light");
  } catch {
    // Sem armazenamento, o modo dura até fechar a página.
  }
  listeners.forEach((listener) => listener());
}
