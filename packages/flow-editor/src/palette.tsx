"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import type { Catalog, Service } from "@nego-ango/web-core";
import { ServiceBadges, ServiceLogo } from "@nego-ango/web-core";

/** O que está a ser arrastado da paleta para o quadro. */
export type DragItem = { kind: "group"; name: string } | { kind: "service"; serviceId: string };

const DRAG_TYPE = "application/x-nego-ango";

export function readDragItem(event: DragEvent): DragItem | null {
  const text = event.dataTransfer.getData(DRAG_TYPE);
  return text ? (JSON.parse(text) as DragItem) : null;
}

export function acceptDrag(event: DragEvent) {
  if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
}

function dragProps(item: DragItem) {
  return {
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.dataTransfer.setData(DRAG_TYPE, JSON.stringify(item));
      event.dataTransfer.effectAllowed = "copy";
    },
  };
}

const itemClass =
  "flex w-full cursor-grab items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-2 text-left text-sm hover:border-accent active:cursor-grabbing";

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
          <button
            key={name}
            type="button"
            className={itemClass}
            onClick={() => onAdd({ kind: "group", name })}
            {...dragProps({ kind: "group", name })}
          >
            <span aria-hidden className="size-2.5 rounded-sm border-2 border-accent" />
            {name}
          </button>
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

function PaletteSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-xs font-semibold text-muted">{title}</h2>
      <div className="flex flex-col gap-1.5">{children}</div>
    </section>
  );
}

function ServiceItem({ service, onAdd }: { service: Service; onAdd: (item: DragItem) => void }) {
  const item: DragItem = { kind: "service", serviceId: service.id };
  return (
    <button type="button" className={itemClass} onClick={() => onAdd(item)} {...dragProps(item)}>
      <LogoTile logo={service.logo} />
      <span className="min-w-0 flex-1 truncate">{service.name}</span>
      {!service.published && <ServiceBadges service={service} />}
    </button>
  );
}

/** Fundo branco fixo, porque os logótipos foram desenhados para fundos claros. */
export function LogoTile({ logo }: { logo: string | null }) {
  return (
    <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded bg-white p-0.5">
      <ServiceLogo logo={logo} className="pointer-events-none max-h-full max-w-full" />
    </span>
  );
}
