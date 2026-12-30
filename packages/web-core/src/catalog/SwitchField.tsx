"use client";

import type { FieldOption, FormField } from "../api/types";
import { optionsOf } from "./options";
import { OptionsField } from "./OptionsField";

/** As listas de um switch: uma por cada opção do campo de que depende. */
export function SwitchField({
  field,
  parent,
  onChange,
}: {
  field: FormField;
  parent: FormField | undefined;
  onChange: (field: FormField) => void;
}) {
  const parentOptions = optionsOf(parent);
  if (!parent || parentOptions.length === 0) {
    return (
      <p className="text-sm text-danger">
        {parent
          ? `Acrescente primeiro opções ao campo “${parent.name}”.`
          : "Precisa de um campo do tipo lista antes deste."}
      </p>
    );
  }

  const cases = field.switch ?? [];
  const setOptions = (optionId: string, options: FieldOption[]) =>
    onChange({
      ...field,
      switch: cases.map((item) => (item.optionId === optionId ? { optionId, options } : item)),
    });

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">O que mostrar para cada opção de “{parent.name}”</p>
      {cases.map(({ optionId, options }) => (
        <details key={optionId} className="rounded-md border border-line bg-surface">
          <summary className="cursor-pointer px-3 py-2 text-sm">
            {parentOptions.find(({ id }) => id === optionId)?.label || "Opção sem nome"}{" "}
            <span className={options.length ? "text-muted" : "text-danger"}>
              {options.length ? `(${options.length})` : "sem opções"}
            </span>
          </summary>
          <div className="px-3 pb-3">
            <OptionsField options={options} onChange={(next) => setOptions(optionId, next)} />
          </div>
        </details>
      ))}
    </div>
  );
}
