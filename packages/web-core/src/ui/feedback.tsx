"use client";

import type { ReactNode } from "react";

type Tone = "neutral" | "good" | "warn" | "bad";

const toneStyles: Record<Tone, string> = {
  neutral: "border-line text-muted",
  good: "border-transparent bg-accent-soft text-link",
  warn: "border-signal/40 text-[color-mix(in_srgb,var(--signal)_75%,var(--ink))]",
  bad: "border-transparent bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}

export function Notice({ tone = "bad", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`rounded-md border px-4 py-3 text-sm ${toneStyles[tone]}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <p role="status" className="py-12 text-center text-sm text-muted">
      A carregar…
    </p>
  );
}
