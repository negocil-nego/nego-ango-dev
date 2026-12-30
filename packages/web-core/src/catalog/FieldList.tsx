"use client";

import { useState } from "react";
import type { FormField } from "../api/types";
import { Button } from "../ui";
import { canMove, tidyFields } from "./dependence";
import { FieldEditor } from "./FieldEditor";
import { FieldRow } from "./FieldRow";
import { move, newField } from "./forms";

/** Os campos de um formulário. Só um fica aberto de cada vez. */
export function FieldList({
  fields,
  onChange,
}: {
  fields: FormField[];
  onChange: (fields: FormField[]) => void;
}) {
  // Um formulário novo traz um campo por preencher, que aparece logo aberto.
  const [open, setOpen] = useState(() => fields.find(({ name }) => !name)?.id ?? null);

  const change = (next: FormField[]) => onChange(tidyFields(next));

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {fields.map((field, index) => (
          <li key={field.id} className="rounded-md bg-paper">
            <FieldRow
              field={field}
              open={open === field.id}
              dependsOn={fields.find(({ id }) => id === field.dependenceFormId)?.name}
              canMoveUp={canMove(fields, index, -1)}
              canMoveDown={canMove(fields, index, 1)}
              onToggle={() => setOpen(open === field.id ? null : field.id)}
              onMove={(step) => change(move(fields, index, step))}
              onRemove={() => change(fields.filter(({ id }) => id !== field.id))}
            />
            {open === field.id && (
              <FieldEditor
                field={field}
                previous={fields.slice(0, index)}
                onChange={(next) =>
                  change(fields.map((current) => (current.id === field.id ? next : current)))
                }
              />
            )}
          </li>
        ))}
      </ol>
      <Button
        small
        className="self-start"
        onClick={() => {
          const field = newField();
          change([...fields, field]);
          setOpen(field.id);
        }}
      >
        Adicionar campo
      </Button>
    </div>
  );
}
