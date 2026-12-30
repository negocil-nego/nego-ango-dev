"use client";

import { useState } from "react";
import type { Catalog, Service } from "@nego-ango/web-core";
import { floatingClass } from "@nego-ango/web-core";
import { PaletteSection } from "../palette/PaletteSection";
import { ServiceToggle } from "./ServiceToggle";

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
  const matching = [...catalog.services, ...pending].filter(({ name }) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const sections = catalog.groups
    .map(({ id, name }) => ({ id, name, services: matching.filter((s) => s.groupId === id) }))
    .filter(({ services }) => services.length > 0);

  return (
    <aside
      aria-label="Serviços"
      className="absolute left-4 top-16 z-10 flex max-h-[calc(100%-7rem)] w-64 flex-col rounded-2xl border border-line bg-surface shadow-lg"
    >
      <div className="flex items-center gap-1 p-2">
        <input
          type="search"
          aria-label="Procurar serviço"
          placeholder="Procurar serviço"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-xl bg-paper px-3 text-sm"
        />
        <button
          type="button"
          aria-label="Minimizar"
          aria-expanded
          className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-accent-soft hover:text-ink"
          onClick={() => setOpen(false)}
        >
          −
        </button>
      </div>
      <div className="flex flex-col gap-4 overflow-y-auto px-2 pb-3">
        {sections.length === 0 && <p className="px-2 text-sm text-muted">Nenhum serviço.</p>}
        {sections.map(({ id, name, services }) => (
          <PaletteSection key={id} title={name}>
            {services.map((service) => (
              <ServiceToggle
                key={service.id}
                service={service}
                connected={connected.has(service.id)}
                onToggle={() => onToggle(service)}
              />
            ))}
          </PaletteSection>
        ))}
      </div>
    </aside>
  );
}
