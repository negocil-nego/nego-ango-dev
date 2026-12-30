"use client";

import { useState } from "react";

const key = "nego-ango-grupos-fechados";

function read(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    // Sem armazenamento, os grupos começam todos abertos.
    return [];
  }
}

/** Que grupos a pessoa fechou na barra lateral. Fica lembrado neste browser. */
export function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState(() => new Set(read()));

  function save(next: Set<string>) {
    setCollapsed(next);
    try {
      localStorage.setItem(key, JSON.stringify([...next]));
    } catch {
      // A escolha vale só até a página ser recarregada.
    }
  }

  function toggle(groupId: string) {
    const next = new Set(collapsed);
    if (!next.delete(groupId)) next.add(groupId);
    save(next);
  }

  /** Fecha ou abre todos os grupos de uma vez. */
  function setAll(groupIds: string[], closed: boolean) {
    save(new Set(closed ? groupIds : []));
  }

  return { collapsed, toggle, setAll };
}
