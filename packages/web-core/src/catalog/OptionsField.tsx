"use client";

import type { FieldOption } from "../api/types";
import { Button } from "../ui";
import { move } from "./forms";
import { OptionRow } from "./OptionRow";
import { newOption } from "./options";

/** As opções de uma lista, com os botões para acrescentar, ordenar e remover. */
export function OptionsField({
  options,
  onChange,
}: {
  options: FieldOption[];
  onChange: (options: FieldOption[]) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <ol className="flex flex-col gap-1.5">
        {options.map((option, index) => (
          <OptionRow
            key={option.id ?? index}
            option={option}
            first={index === 0}
            last={index === options.length - 1}
            onChange={(next) => onChange(options.with(index, next))}
            onMove={(step) => onChange(move(options, index, step))}
            onRemove={() => onChange(options.toSpliced(index, 1))}
            onPasteLines={(lines) =>
              onChange(
                options.toSpliced(
                  index,
                  option.label ? 0 : 1,
                  ...lines.map((line) => newOption(line)),
                ),
              )
            }
          />
        ))}
      </ol>
      <Button
        small
        className="self-start"
        title="Também pode colar uma lista no nome, com uma opção por linha."
        onClick={() => onChange([...options, newOption()])}
      >
        Adicionar opção
      </Button>
    </div>
  );
}
