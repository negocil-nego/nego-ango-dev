"use client";

import type { Service } from "@nego-ango/web-core";
import { ServiceBadges } from "@nego-ango/web-core";
import { dragProps } from "./drag";
import type { DragItem } from "./drag";
import { LogoTile } from "./LogoTile";

const itemClass =
  "flex w-full cursor-grab items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-2 text-left text-sm hover:border-accent active:cursor-grabbing";

type AddItem = (item: DragItem) => void;

export function GroupItem({ name, onAdd }: { name: string; onAdd: AddItem }) {
  return (
    <button
      type="button"
      className={itemClass}
      onClick={() => onAdd({ kind: "group", name })}
      {...dragProps({ kind: "group", name })}
    >
      <span aria-hidden className="size-2.5 rounded-sm border-2 border-accent" />
      {name}
    </button>
  );
}

export function ServiceItem({ service, onAdd }: { service: Service; onAdd: AddItem }) {
  const item: DragItem = { kind: "service", serviceId: service.id };
  return (
    <button type="button" className={itemClass} onClick={() => onAdd(item)} {...dragProps(item)}>
      <LogoTile logo={service.logo} />
      <span className="min-w-0 flex-1 truncate">{service.name}</span>
      {!service.published && <ServiceBadges service={service} />}
    </button>
  );
}
