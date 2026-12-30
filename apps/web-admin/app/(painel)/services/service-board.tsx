"use client";

import type { Service, ServiceGroup } from "@nego-ango/web-core";
import { Icon } from "@nego-ango/web-core";
import type { ServiceActionsProps } from "./service-actions";
import { ServiceCard } from "./service-card";

interface ServiceBoardProps {
  services: Service[];
  groups: ServiceGroup[];
  actions: ServiceActionsProps;
}

/** Um bloco por grupo, que abre e fecha, com um cartão por serviço. Os grupos vazios não aparecem. */
export function ServiceBoard({ services, groups, actions }: ServiceBoardProps) {
  return (
    <div className="flex flex-col gap-4">
      {groups
        .map((group) => ({ ...group, items: services.filter(({ groupId }) => groupId === group.id) }))
        .filter(({ items }) => items.length > 0)
        .map(({ id, name, items }) => (
          <details key={id} open className="group rounded-3xl border border-line bg-accent-soft/50 p-3">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-2 py-1.5 [&::-webkit-details-marker]:hidden">
              <h2 className="font-semibold">{name}</h2>
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs text-muted">
                {items.length} {items.length === 1 ? "serviço" : "serviços"}
              </span>
              <Icon name="expand" className="ml-auto size-5 transition group-open:rotate-180" />
            </summary>
            <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
              {items.map((service) => (
                <ServiceCard key={service.id} service={service} actions={actions} />
              ))}
            </ul>
          </details>
        ))}
    </div>
  );
}
