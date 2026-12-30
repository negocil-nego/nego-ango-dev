"use client";

import type { ProjectStatus } from "@nego-ango/web-core";
import { useState } from "react";
import { Card } from "../_ui/card";
import { Dot, statuses } from "../_ui/project-status";
import { Pie } from "./pie";

/** A divisão dos projectos por estado. Os números estão na legenda, por isso a cor nunca é a única pista. */
export function StatusChart({ totals }: { totals: Record<ProjectStatus, number> }) {
  const [active, setActive] = useState<ProjectStatus | null>(null);
  const total = statuses.reduce((sum, { value }) => sum + totals[value], 0);
  const slices = statuses.map((status) => ({ ...status, amount: totals[status.value] }));

  return (
    <Card title="Projectos por estado">
      {total === 0 ? (
        <p className="py-16 text-center text-sm text-muted">Ainda não há projectos.</p>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          <Pie slices={slices} total={total} active={active} onActive={setActive} />
          <ul className="flex min-w-56 flex-1 flex-col gap-1">
            {slices.map(({ value, label, color, amount }) => (
              <li
                key={value}
                onPointerEnter={() => setActive(value)}
                onPointerLeave={() => setActive(null)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm ${active === value ? "bg-paper" : ""}`}
              >
                <Dot color={color} />
                <span className="flex-1">{label}</span>
                <span className="font-semibold tabular-nums">{amount}</span>
                <span className="w-11 text-right tabular-nums text-muted">
                  {Math.round((amount / total) * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
