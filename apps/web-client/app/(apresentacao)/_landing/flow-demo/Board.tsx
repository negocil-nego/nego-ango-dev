"use client";

import type { DemoService } from "../catalog-data";
import { groups } from "./demo-data";
import { GroupCard } from "./GroupCard";

/** Curvas do início (à esquerda) até ao meio de cada um dos três grupos. */
const edges = ["M0 150 C60 150 40 50 100 50", "M0 150 L100 150", "M0 150 C60 150 40 250 100 250"];

interface BoardProps {
  connected: boolean[];
  selected: DemoService | null;
  onToggle: (index: number) => void;
  onOpen: (service: DemoService) => void;
}

/** O quadro: o início, as ligações e os três grupos. */
export function Board({ connected, selected, onToggle, onOpen }: BoardProps) {
  return (
    <div className="site-board flex flex-col px-4 py-6 sm:px-8 sm:py-8">
      <p className="mb-6 text-sm text-muted">
        Experimente: toque num serviço ou desligue um grupo.
      </p>
      <div className="flex flex-1 items-stretch">
        <div className="flex items-center">
          <span className="rounded-full border-2 border-signal bg-surface px-3 py-2 text-sm font-semibold sm:px-5">
            Início
          </span>
        </div>
        {/* O svg é absoluto para tomar a altura dos grupos em vez de a definir. */}
        <div className="relative w-6 shrink-0 sm:w-auto sm:flex-1">
          <svg
            aria-hidden
            viewBox="0 0 100 300"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {edges.map((path, index) => (
              <path key={path} d={path} data-connected={connected[index]} className="flow-edge" />
            ))}
          </svg>
        </div>
        <ul className="grid min-w-0 flex-1 auto-rows-fr sm:w-72 sm:flex-none">
          {groups.map((group, index) => (
            <GroupCard
              key={group.name}
              group={group}
              connected={connected[index]}
              selected={selected}
              onToggle={() => onToggle(index)}
              onOpen={onOpen}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
