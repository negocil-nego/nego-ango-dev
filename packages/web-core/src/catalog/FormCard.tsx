"use client";

import type { FormDefinition } from "../api/types";
import { Button, TextField } from "../ui";
import { FieldList } from "./FieldList";

/** Um formulário do serviço: o nome e os campos. */
export function FormCard({
  form,
  onChange,
  onRemove,
}: {
  form: FormDefinition;
  onChange: (form: FormDefinition) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-md border border-line p-3">
      <div className="mb-3 flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            label="Nome do formulário"
            value={form.name}
            maxLength={120}
            onChange={(event) => onChange({ ...form, name: event.target.value })}
          />
        </div>
        <Button variant="danger" onClick={onRemove} aria-label={`Remover formulário ${form.name}`}>
          Remover
        </Button>
      </div>
      <FieldList fields={form.fields} onChange={(fields) => onChange({ ...form, fields })} />
    </div>
  );
}
