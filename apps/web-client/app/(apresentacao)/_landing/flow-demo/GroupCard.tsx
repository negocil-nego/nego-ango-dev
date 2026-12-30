"use client";

import type { DemoGroup, DemoService } from "../catalog-data";
import { Logo } from "../Logo";

interface GroupCardProps {
  group: DemoGroup;
  connected: boolean;
  selected: DemoService | null;
  onToggle: () => void;
  onOpen: (service: DemoService) => void;
}

/** Um grupo do quadro, com o interruptor que o liga ao início. */
export function GroupCard({ group, connected, selected, onToggle, onOpen }: GroupCardProps) {
  return (
    <li className="flex flex-col justify-center py-2">
      <div
        className={`rounded-lg border-2 border-line bg-surface ${connected ? "" : "opacity-60"}`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
          <span className="truncate text-sm font-semibold">{group.name}</span>
          <button
            type="button"
            role="switch"
            aria-checked={connected}
            aria-label={`Ligar ${group.name} ao início`}
            onClick={onToggle}
            className="group -my-1 shrink-0 py-1"
          >
            <span className="flex h-5 w-9 rounded-full bg-line p-0.5 group-aria-checked:justify-end group-aria-checked:bg-signal">
              <span className="size-4 rounded-full bg-paper" />
            </span>
          </button>
        </div>
        <ul className="flex flex-col gap-1.5 p-2">
          {group.services.map((service) => (
            <li key={service.name}>
              <button
                type="button"
                disabled={!connected}
                aria-pressed={selected === service}
                onClick={() => onOpen(service)}
                className="flex w-full items-center gap-2 rounded-md border border-transparent bg-paper px-2 py-1.5 text-left text-sm enabled:hover:border-muted aria-pressed:border-signal"
              >
                <Logo service={service} className="h-7 w-11" />
                {service.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
