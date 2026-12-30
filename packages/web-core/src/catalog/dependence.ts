import type { FormField, SwitchCase } from "../api/types";
import { optionsOf, withIds } from "./options";

/**
 * Acerta as dependências depois de uma alteração. Um campo só pode depender de um campo anterior,
 * e um switch tem uma lista por cada opção do campo de que depende.
 */
export function tidyFields(fields: FormField[]): FormField[] {
  const previous = new Map<string, FormField>();
  return fields.map((field) => {
    const parent = previous.get(field.dependenceFormId ?? "");
    const next: FormField = {
      ...field,
      dependenceFormId: parent?.id ?? null,
      options: withIds(field.options),
      switch: field.type === "switch" ? casesFor(parent, field.switch ?? []) : null,
    };
    previous.set(next.id, next);
    return next;
  });
}

function casesFor(parent: FormField | undefined, cases: SwitchCase[]): SwitchCase[] {
  return optionsOf(parent).map((option) => {
    const optionId = option.id!;
    return cases.find((item) => item.optionId === optionId) ?? { optionId, options: [] };
  });
}

/** Trocar de lugar não pode deixar um campo antes daquele de que depende. */
export function canMove(fields: FormField[], index: number, step: -1 | 1): boolean {
  const first = fields[step === 1 ? index : index - 1];
  const second = fields[step === 1 ? index + 1 : index];
  return Boolean(first && second && second.dependenceFormId !== first.id);
}

/** Copia os campos com identificadores novos, mantendo as ligações entre eles. */
export function copyFields(fields: FormField[]): FormField[] {
  const ids = new Map<string, string>();
  const newId = (old: string) => {
    if (!ids.has(old)) ids.set(old, crypto.randomUUID());
    return ids.get(old)!;
  };
  const copyOptions = (options: FormField["options"]) =>
    withIds(options).map((option) => ({ ...option, id: newId(option.id!) }));

  return fields.map((field) => ({
    ...field,
    id: newId(field.id),
    dependenceFormId: field.dependenceFormId ? newId(field.dependenceFormId) : null,
    options: copyOptions(field.options),
    switch:
      field.switch?.map(({ optionId, options }) => ({
        optionId: newId(optionId),
        options: copyOptions(options),
      })) ?? null,
  }));
}
