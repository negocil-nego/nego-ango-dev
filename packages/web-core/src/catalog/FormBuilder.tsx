"use client";

import type { FormDefinition } from "../api/types";
import { Button } from "../ui";
import { FormCard } from "./FormCard";
import { copyForm, newForm } from "./forms";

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
