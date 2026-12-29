"use client";

import type { FormField } from "../api/types";
import { Button } from "../ui";
import { typeLabels } from "./field-types";

interface FieldRowProps {
  field: FormField;
  open: boolean;
  /** Nome do campo de que este depende. */
  dependsOn?: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onToggle: () => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
}

/**
 * Uma linha da lista de campos, com os botões para ordenar e remover. Um campo não passa para
 * antes daquele de que depende.
 */
export function FieldRow(props: FieldRowProps) {
  const { field, open, dependsOn, onToggle, onMove, onRemove } = props;
  return (
    <div className="flex items-center gap-1 px-2 py-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="min-w-0 flex-1 truncate py-1 text-left text-sm"
      >
        <span className={`font-medium ${field.name ? "" : "text-danger"}`}>
          {field.name || "Campo sem nome"}
        </span>{" "}
        <span className="text-muted">{typeLabels[field.type]}</span>
        {dependsOn && <span className="block text-xs text-muted">Depende de {dependsOn}</span>}
      </button>
      <Button
        small
        variant="ghost"
        disabled={!props.canMoveUp}
        aria-label={`Subir ${field.name}`}
        onClick={() => onMove(-1)}
      >
        ↑
      </Button>
      <Button
        small
        variant="ghost"
        disabled={!props.canMoveDown}
        aria-label={`Descer ${field.name}`}
        onClick={() => onMove(1)}
      >
        ↓
      </Button>
      <Button small variant="ghost" aria-label={`Remover ${field.name}`} onClick={onRemove}>
        ✕
      </Button>
    </div>
  );
}
