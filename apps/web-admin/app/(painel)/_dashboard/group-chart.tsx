"use client";

import type { GroupUsage } from "@nego-ango/web-core";
import { useState } from "react";
import { Card } from "../_ui/card";
import { Column } from "./column";

/** Um gráfico de barras com os serviços de um grupo, e um selector para trocar de grupo. */
export function GroupChart({ groups }: { groups: GroupUsage[] }) {
  // Começa pelo primeiro grupo que já tem serviços em uso.
  const [chosen, setChosen] = useState(
    () => (groups.find(({ services }) => services.some(({ projects }) => projects > 0)) ?? groups[0])?.id,
  );
  const group = groups.find(({ id }) => id === chosen);
  const highest = Math.max(1, ...(group?.services ?? []).map(({ projects }) => projects));

  return (
    <Card
      title="Grupo de serviços"
      aside={
        <select
          aria-label="Grupo"
          value={chosen}
          onChange={(event) => setChosen(event.target.value)}
          className="h-9 max-w-full rounded-full border border-line bg-paper px-3 text-sm"
        >
          {groups.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      }
    >
      <p className="-mt-3 mb-4 text-sm text-muted">Projectos que usam cada serviço</p>
      {!group || group.services.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">Este grupo ainda não tem serviços.</p>
      ) : (
        <ul className="relative flex gap-3 overflow-x-auto pb-1">
          {group.services.map((service) => (
            <Column key={service.id} service={service} highest={highest} />
          ))}
        </ul>
      )}
    </Card>
  );
}
