"use client";

import type { FieldType, FormField } from "../api/types";
import { SelectField, TextField } from "../ui";
import { typeLabels } from "./field-types";
import { keyFromName } from "./forms";
import { OptionsField } from "./OptionsField";

/** As definições de um campo: nome, chave, tipo, ajuda e se é obrigatório. */
export function FieldEditor({
  field,
  onChange,
}: {
  field: FormField;
  onChange: (field: FormField) => void;
}) {
  function rename(name: string) {
    // A chave acompanha o nome até alguém a escrever à mão.
    const automatic = field.key === "" || field.key === keyFromName(field.name);
    onChange({ ...field, name, key: automatic ? keyFromName(name) : field.key });
  }

  const options = field.options ?? [];

  return (
    <div className="flex flex-col gap-3 border-t border-line px-3 py-3">
      <TextField
        label="Nome"
        value={field.name}
        maxLength={120}
        onChange={(event) => rename(event.target.value)}
      />
      <TextField
        label="Chave"
        hint="Nome do valor no webhook. Só letras, números e _."
        value={field.key}
        maxLength={60}
        onChange={(event) => onChange({ ...field, key: event.target.value })}
      />
      <SelectField
        label="Tipo"
        value={field.type}
        onChange={(event) => onChange({ ...field, type: event.target.value as FieldType })}
      >
        {Object.entries(typeLabels).map(([type, label]) => (
          <option key={type} value={type}>
            {label}
          </option>
        ))}
      </SelectField>
      {field.type === "select" && (
        <OptionsField
          key={field.id}
          initial={options.map(({ label }) => label).join("\n")}
          onChange={(labels) =>
            onChange({ ...field, options: labels.map((label) => ({ label, value: label })) })
          }
        />
      )}
      <TextField
        label="Texto de ajuda"
        value={field.helpText ?? ""}
        maxLength={300}
        onChange={(event) => onChange({ ...field, helpText: event.target.value || null })}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={field.required}
          onChange={(event) => onChange({ ...field, required: event.target.checked })}
        />
        Obrigatório
      </label>
    </div>
  );
}
