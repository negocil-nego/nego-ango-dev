"use client";

import { useState } from "react";
import type { DemoGroup, DemoService } from "../catalog-data";
import { Logo } from "../Logo";

/** Sem maiúsculas nem acentos, como na pesquisa dos SDKs. */
const simplify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Primeira tela do telemóvel: a pesquisa e os serviços dos grupos ligados. */
export function PhoneServices({
  groups,
  onOpen,
}: {
  groups: DemoGroup[];
  onOpen: (service: DemoService) => void;
}) {
  const [search, setSearch] = useState("");
  const query = simplify(search);
  const visible = groups
    .map((group) => ({
      ...group,
      services: group.services.filter(({ name }) =>
        simplify(`${group.name}\n${name}`).includes(query),
      ),
    }))
    .filter(({ services }) => services.length > 0);

  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted">
        Nenhum grupo está ligado ao início, por isso não há serviços para mostrar.
      </p>
    );
  }
  return (
    <>
      <p className="font-semibold">Serviços</p>
      <input
        type="search"
        aria-label="Pesquisar serviços"
        placeholder="Pesquisar serviços"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mt-3 h-9 w-full rounded-lg border border-line bg-surface px-3 text-xs"
      />
      {visible.length === 0 && (
        <p role="status" className="py-8 text-center text-xs text-muted">
          Nenhum serviço encontrado.
        </p>
      )}
      {visible.map((group) => (
        <div key={group.name} className="mt-4">
          <p className="mb-2 text-xs text-muted">{group.name}</p>
          <div className="grid grid-cols-2 gap-2">
            {group.services.map((service) => (
              <button
                key={service.name}
                type="button"
                onClick={() => onOpen(service)}
                className="flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border border-line px-1.5 py-3 text-xs font-medium hover:border-accent"
              >
                <Logo service={service} className="h-10 w-14" />
                <span className="w-full truncate text-center">{service.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
