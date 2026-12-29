"use client";

import type { FieldOption } from "../api/types";
import { Button } from "../ui";
import { renameOption } from "./options";

const inputClass = "h-8 min-w-0 rounded-md border border-line bg-surface px-2 text-sm";

interface OptionRowProps {
  option: FieldOption;
  first: boolean;
  last: boolean;
  onChange: (option: FieldOption) => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
  /** Colar várias linhas cria uma opção por linha. */
  onPasteLines: (lines: string[]) => void;
}

/** Uma opção de uma lista: o nome que se vê e o valor que se envia. */
export function OptionRow(props: OptionRowProps) {
  const { option, onChange, onMove, onRemove } = props;
  const name = option.label || "opção sem nome";
  return (
    <li className="grid grid-cols-[1fr_1fr_auto] items-center gap-1">
      <input
        aria-label="Nome da opção"
        placeholder="Nome"
        className={inputClass}
        value={option.label}
        maxLength={120}
        onChange={(event) => onChange(renameOption(option, event.target.value))}
        onPaste={(event) => {
          const text = event.clipboardData.getData("text");
          const lines = text.split(/\r?\n/).flatMap((line) => line.trim() || []);
          if (lines.length < 2) return;
          event.preventDefault();
          props.onPasteLines(lines);
        }}
      />
      <input
        aria-label={`Valor de ${name}`}
        placeholder="Valor"
        className={`${inputClass} font-mono text-xs`}
        value={option.value}
        maxLength={120}
        onChange={(event) => onChange({ ...option, value: event.target.value })}
      />
      <div className="flex">
        <Button
          small
          variant="ghost"
          disabled={props.first}
          aria-label={`Subir ${name}`}
          onClick={() => onMove(-1)}
        >
          ↑
        </Button>
        <Button
          small
          variant="ghost"
          disabled={props.last}
          aria-label={`Descer ${name}`}
          onClick={() => onMove(1)}
        >
          ↓
        </Button>
        <Button small variant="ghost" aria-label={`Remover ${name}`} onClick={onRemove}>
          ✕
        </Button>
      </div>
    </li>
  );
}
