"use client";

import type { SubmissionSummary } from "@nego-ango/web-core";
import { Icon } from "@nego-ango/web-core";
import { StatusCard } from "./StatusCard";
import { TopServices } from "./TopServices";

/** A área de dashboard. Conta sempre o projecto inteiro, mesmo com a tabela filtrada. */
export function SummaryCards({ summary }: { summary: SubmissionSummary }) {
  return (
    <aside
      aria-label="Resumo"
      className="grid content-start gap-4 @2xl:grid-cols-2 @5xl:grid-cols-1"
    >
      <section className="flex min-h-36 flex-col justify-between rounded-3xl bg-accent p-5 text-accent-ink @2xl:col-span-2 @5xl:col-span-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="pt-1.5 text-sm font-medium">Submissões realizadas</h2>
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-[#141518]">
            <Icon name="inbox" />
          </span>
        </div>
        <p className="text-5xl font-semibold tracking-tight">
          {summary.total.toLocaleString("pt-AO")}
        </p>
      </section>
      <StatusCard summary={summary} />
      <TopServices summary={summary} />
    </aside>
  );
}
