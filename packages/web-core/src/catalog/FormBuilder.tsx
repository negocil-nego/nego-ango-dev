"use client";

import { useState } from "react";
import type { FieldType, FormDefinition, FormField } from "../api/types";
import { Button, SelectField, TextField } from "../ui";
import { copyForm, keyFromName, move, newField, newForm } from "./forms";

const typeLabels: Record<FieldType, string> = {
  text: "Texto",
  number: "Número",
  amount: "Valor em dinheiro",
  select: "Lista de opções",
};

/** Edita os formulários de um serviço: que campos têm, por que ordem e de que tipo. */
export function FormBuilder({
  forms,
  templates,
  onChange,
  disabled = false,
}: {
  forms: FormDefinition[];
  /** Formulários base que se podem copiar. */
  templates: FormDefinition[];
  onChange: (forms: FormDefinition[]) => void;
  disabled?: boolean;
}) {
  const replace = (index: number, form: FormDefinition) =>
    onChange(forms.map((current, position) => (position === index ? form : current)));

  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-4">
      {forms.map((form, index) => (
        <FormCard
          key={form.id}
          form={form}
          onChange={(next) => replace(index, next)}
          onRemove={() => onChange(forms.filter((_, position) => position !== index))}
        />
      ))}
      <div className="flex flex-wrap gap-2">
        <Button small onClick={() => onChange([...forms, newForm()])}>
          Adicionar formulário vazio
        </Button>
        {templates.map((template) => (
          <Button
            key={template.id}
            small
            variant="ghost"
            onClick={() => onChange([...forms, copyForm(template)])}
          >
            + {template.name}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function FormCard({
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
            <div className="flex items-center gap-1 px-2 py-1.5">
              <button
                type="button"
                aria-expanded={open === field.id}
                onClick={() => setOpen(open === field.id ? null : field.id)}
                className="min-w-0 flex-1 truncate py-1 text-left text-sm"
              >
                <span className={`font-medium ${field.name ? "" : "text-danger"}`}>
                  {field.name || "Campo sem nome"}
                </span>{" "}
                <span className="text-muted">{typeLabels[field.type]}</span>
              </button>
              <Button
                small
                variant="ghost"
                disabled={index === 0}
                aria-label={`Subir ${field.name}`}
                onClick={() => onChange(move(fields, index, -1))}
              >
                ↑
              </Button>
              <Button
                small
                variant="ghost"
                disabled={index === fields.length - 1}
                aria-label={`Descer ${field.name}`}
                onClick={() => onChange(move(fields, index, 1))}
              >
                ↓
              </Button>
              <Button
                small
                variant="ghost"
                aria-label={`Remover ${field.name}`}
                onClick={() => onChange(fields.filter(({ id }) => id !== field.id))}
              >
                ✕
              </Button>
            </div>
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

function FieldEditor({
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

function OptionsField({
  initial,
  onChange,
}: {
  initial: string;
  onChange: (labels: string[]) => void;
}) {
  // O texto fica aqui, para não perder as linhas vazias enquanto se escreve.
  const [text, setText] = useState(initial);
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      Opções, uma por linha
      <textarea
        rows={4}
        value={text}
        className="rounded-md border border-line bg-surface px-3 py-2 font-normal"
        onChange={(event) => {
          setText(event.target.value);
          const labels = event.target.value.split("\n").map((label) => label.trim());
          onChange([...new Set(labels.filter(Boolean))]);
        }}
      />
    </label>
  );
}
