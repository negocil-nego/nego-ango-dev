"use client";

import type { ReactNode } from "react";

export function PaletteSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-1 px-2 text-xs font-semibold text-muted">{title}</h2>
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  );
}
