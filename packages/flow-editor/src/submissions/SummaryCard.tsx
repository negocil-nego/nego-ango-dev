import type { ReactNode } from "react";

/** Um cartão do resumo, com o aspecto dos do web-admin. */
export function SummaryCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-3xl border border-line bg-surface p-5">
      <h2 className="mb-4 text-base font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
