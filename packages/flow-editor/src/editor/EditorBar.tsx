"use client";

import type { ReactNode } from "react";

/** A barra do editor: o título à esquerda e os botões à direita. */
export function EditorBar({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="flex min-h-14 flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2">
      <h1 className="min-w-0 truncate font-semibold">{title}</h1>
      <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}
