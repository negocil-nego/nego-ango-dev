"use client";

import type { DemoGroup, DemoService } from "../catalog-data";
import { Logo } from "../Logo";

/** Primeira tela do telemóvel: os serviços dos grupos ligados. */
export function PhoneServices({
  groups,
  onOpen,
}: {
  groups: DemoGroup[];
  onOpen: (service: DemoService) => void;
}) {
  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted">
        Nenhum grupo está ligado ao início, por isso não há serviços para mostrar.
      </p>
    );
  }
  return (
    <>
      <p className="font-semibold">O que pretende fazer?</p>
      {groups.map((group) => (
        <div key={group.name} className="mt-4">
          <p className="mb-2 text-xs font-semibold">{group.name}</p>
          <div className="grid grid-cols-2 gap-2">
            {group.services.map((service) => (
              <button
                key={service.name}
                type="button"
                onClick={() => onOpen(service)}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface p-1.5 text-left text-xs leading-tight hover:border-accent"
              >
                <Logo service={service} className="h-8 w-10" />
                {service.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
