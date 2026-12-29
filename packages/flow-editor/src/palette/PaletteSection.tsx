"use client";

import type { ReactNode } from "react";

export function PaletteSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-xs font-semibold text-muted">{title}</h2>
      <div className="flex flex-col gap-1.5">{children}</div>
    </section>
  );
}
