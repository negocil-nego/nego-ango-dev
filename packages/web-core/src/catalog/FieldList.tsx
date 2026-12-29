"use client";

import { useState } from "react";
import type { FormField } from "../api/types";
import { Button } from "../ui";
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

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {fields.map((field, index) => (
          <li key={field.id} className="rounded-md bg-paper">
            <FieldRow
              field={field}
              open={open === field.id}
              first={index === 0}
              last={index === fields.length - 1}
              onToggle={() => setOpen(open === field.id ? null : field.id)}
              onMove={(step) => onChange(move(fields, index, step))}
              onRemove={() => onChange(fields.filter(({ id }) => id !== field.id))}
            />
            {open === field.id && (
              <FieldEditor
                field={field}
                onChange={(next) =>
                  onChange(fields.map((current) => (current.id === field.id ? next : current)))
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
          onChange([...fields, field]);
          setOpen(field.id);
        }}
      >
        Adicionar campo
      </Button>
    </div>
  );
}
