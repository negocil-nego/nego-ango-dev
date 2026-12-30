"use client";

import { Button } from "@nego-ango/web-core";

interface ServiceRowProps {
  name: string;
  first: boolean;
  last: boolean;
  onSelect: () => void;
  onMove: (step: -1 | 1) => void;
}

/** Um serviço do grupo, com os botões para mudar a ordem. */
export function ServiceRow({ name, first, last, onSelect, onMove }: ServiceRowProps) {
  return (
    <li className="flex items-center gap-1 rounded-md bg-paper px-2 py-1">
      <button
        type="button"
        className="min-w-0 flex-1 truncate py-1 text-left text-sm"
        onClick={onSelect}
      >
        {name}
      </button>
      <Button
        small
        variant="ghost"
        disabled={first}
        aria-label={`Subir ${name}`}
        onClick={() => onMove(-1)}
      >
        ↑
      </Button>
      <Button
        small
        variant="ghost"
        disabled={last}
        aria-label={`Descer ${name}`}
        onClick={() => onMove(1)}
      >
        ↓
      </Button>
    </li>
  );
}
