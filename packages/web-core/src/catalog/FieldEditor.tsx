"use client";

import type { FieldType, FormField } from "../api/types";
import { SelectField, TextField } from "../ui";
import { typeLabels } from "./field-types";
import { DependenceField } from "./DependenceField";
import { keyFromName } from "./forms";
import { isChoice } from "./options";
import { OptionsField } from "./OptionsField";
import { SwitchField } from "./SwitchField";

/** As definições de um campo: nome, chave, tipo, ajuda e se é obrigatório. */
export function FieldEditor({
  field,
  previous,
  onChange,
}: {
  field: FormField;
  /** Os campos que estão antes deste, de que ele pode depender. */
  previous: FormField[];
  onChange: (field: FormField) => void;
}) {
  function rename(name: string) {
    // A chave acompanha o nome até alguém a escrever à mão.
    const automatic = field.key === "" || field.key === keyFromName(field.name);
    onChange({ ...field, name, key: automatic ? keyFromName(name) : field.key });
  }

  const parent = previous.find(({ id }) => id === field.dependenceFormId);

  function changeType(type: FieldType) {
    // Um switch precisa de um campo com opções. Sugere o mais próximo.
    const suggested = parent && isChoice(parent) ? parent : previous.findLast(isChoice);
    const dependenceFormId = type === "switch" ? suggested?.id : field.dependenceFormId;
    onChange({ ...field, type, dependenceFormId });
  }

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
        onChange={(event) => changeType(event.target.value as FieldType)}
      >
        {Object.entries(typeLabels).map(([type, label]) => (
          <option key={type} value={type}>
            {label}
          </option>
        ))}
      </SelectField>
      {field.type === "select" && (
        <OptionsField
          options={field.options ?? []}
          onChange={(options) => onChange({ ...field, options })}
        />
      )}
      <DependenceField field={field} previous={previous} onChange={onChange} />
      {field.type === "switch" && <SwitchField field={field} parent={parent} onChange={onChange} />}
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
