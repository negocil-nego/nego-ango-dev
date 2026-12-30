"use client";

import { useState } from "react";
import type { Catalog, Service } from "@nego-ango/web-core";
import { floatingClass } from "@nego-ango/web-core";
import { ServicesGroup } from "./ServicesGroup";
import { ServicesHeader } from "./ServicesHeader";
import { ServiceToggle } from "./ServiceToggle";
import { useCollapsedGroups } from "./useCollapsedGroups";

interface ServicesPanelProps {
  catalog: Catalog;
  connected: Set<string>;
  onToggle: (service: Service) => void;
}

/** Barra lateral flutuante com os serviços de cada grupo. Minimiza para um botão. */
export function ServicesPanel({ catalog, connected, onToggle }: ServicesPanelProps) {
  // Num ecrã pequeno taparia o quadro, por isso começa minimizada.
  const [open, setOpen] = useState(() => window.innerWidth >= 640);
  const [search, setSearch] = useState("");
  const { collapsed, toggle, setAll } = useCollapsedGroups();

  if (!open) {
    return (
      <button
        type="button"
        aria-expanded={false}
        className={`${floatingClass} absolute left-4 top-16 z-10`}
        onClick={() => setOpen(true)}
      >
        Serviços <span className="text-xs text-muted">{connected.size}</span>
      </button>
    );
  }

  // Os serviços próprios já aprovados vêm no catálogo; dos outros, só aqui.
  const pending = catalog.ownServices.filter(({ published }) => !published);
  const searching = search.trim() !== "";
  const matching = [...catalog.services, ...pending].filter(({ name }) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const sections = catalog.groups
    .map(({ id, name }) => ({ id, name, services: matching.filter((s) => s.groupId === id) }))
    .filter(({ services }) => services.length > 0);
  const anyOpen = searching || sections.some(({ id }) => !collapsed.has(id));

  return (
    <aside
      aria-label="Serviços"
      className="absolute left-4 top-16 z-10 flex max-h-[calc(100%-7rem)] w-64 flex-col rounded-2xl border border-line bg-surface shadow-lg"
    >
      <ServicesHeader
        search={search}
        onSearch={setSearch}
        anyOpen={anyOpen}
        onToggleAll={() => setAll(sections.map(({ id }) => id), anyOpen)}
        onMinimize={() => setOpen(false)}
      />
      <div className="flex flex-col overflow-y-auto px-2 pb-2 [scrollbar-width:none]">
        {sections.length === 0 && <p className="px-2 text-sm text-muted">Nenhum serviço.</p>}
        {sections.map(({ id, name, services }) => (
          <ServicesGroup
            key={id}
            name={name}
            connected={services.filter((service) => connected.has(service.id)).length}
            // Um grupo fechado não pode esconder o que a pesquisa encontrou.
            open={searching || !collapsed.has(id)}
            locked={searching}
            onToggle={() => toggle(id)}
          >
            {services.map((service) => (
              <ServiceToggle
                key={service.id}
                service={service}
                connected={connected.has(service.id)}
                onToggle={() => onToggle(service)}
              />
            ))}
          </ServicesGroup>
        ))}
      </div>
    </aside>
  );
}
