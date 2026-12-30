"use client";

import { useState } from "react";
import type { DeliveryStatus, SubmissionSummary } from "@nego-ango/web-core";
import { Pie } from "@nego-ango/web-core";
import { SummaryCard } from "./SummaryCard";
import { StatusDot, statuses } from "./statuses";

/** A divisão das submissões por estado. Os números estão na legenda, por isso a cor nunca é a única pista. */
export function StatusCard({ summary }: { summary: SubmissionSummary }) {
  const [active, setActive] = useState<DeliveryStatus | null>(null);
  const { total, byStatus } = summary;
  const slices = statuses.map(({ value, plural, color }) => ({
    value,
    label: plural,
    color,
    amount: byStatus[value],
  }));

  return (
    <SummaryCard title="Submissões por estado">
      {total === 0 ? (
        <p className="py-8 text-center text-sm text-muted">Ainda não há submissões.</p>
      ) : (
        <>
          <Pie
            slices={slices}
            active={active}
            onActive={setActive}
            className="mx-auto mb-4 size-40"
          />
          <ul className="-mx-2 flex flex-col">
            {slices.map(({ value, label, color, amount }) => (
              <li
                key={value}
                onPointerEnter={() => setActive(value)}
                onPointerLeave={() => setActive(null)}
                className={`flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm ${active === value ? "bg-paper" : ""}`}
              >
                <StatusDot color={color} />
                <span className="flex-1">{label}</span>
                <span className="font-semibold tabular-nums">{amount.toLocaleString("pt-AO")}</span>
                <span className="w-10 text-right tabular-nums text-muted">
                  {Math.round((amount / total) * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </SummaryCard>
  );
}
