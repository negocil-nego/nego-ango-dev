"use client";

import { useState } from "react";
import type { Catalog } from "@nego-ango/web-core";
import type { DragItem } from "./drag";
import { GroupItem, ServiceItem } from "./PaletteItem";
import { PaletteSection } from "./PaletteSection";

/** Coluna da esquerda: os grupos e os serviços que se podem juntar ao fluxo. */
export function Palette({ catalog, onAdd }: { catalog: Catalog; onAdd: (item: DragItem) => void }) {
  const [search, setSearch] = useState("");
  const matches = ({ name }: { name: string }) =>
    name.toLowerCase().includes(search.trim().toLowerCase());
  const available = catalog.services.filter(matches);
  // Os serviços próprios já aprovados aparecem no catálogo, por isso aqui só entram os outros.
  const pending = catalog.ownServices.filter((service) => !service.published && matches(service));

  return (
    <aside aria-label="Elementos" className="flex flex-col gap-5 overflow-y-auto p-4">
      <p className="text-xs text-muted">Arraste para o quadro, ou clique para adicionar.</p>
      <PaletteSection title="Grupos">
        {[...catalog.groups.map(({ name }) => name), "Grupo vazio"].map((name) => (
          <GroupItem key={name} name={name} onAdd={onAdd} />
        ))}
      </PaletteSection>
      <input
        type="search"
        aria-label="Procurar serviço"
        placeholder="Procurar serviço"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="h-9 rounded-md border border-line bg-surface px-3 text-sm"
      />
      {catalog.groups.map((group) => {
        const services = available.filter(({ groupId }) => groupId === group.id);
        return services.length === 0 ? null : (
          <PaletteSection key={group.id} title={group.name}>
            {services.map((service) => (
              <ServiceItem key={service.id} service={service} onAdd={onAdd} />
            ))}
          </PaletteSection>
        );
      })}
      {pending.length > 0 && (
        <PaletteSection title="Os meus serviços por aprovar">
          {pending.map((service) => (
            <ServiceItem key={service.id} service={service} onAdd={onAdd} />
          ))}
        </PaletteSection>
      )}
    </aside>
  );
}
