import type { FormDefinition, FormField } from "../api/types";
import { copyFields } from "./dependence";

export function newField(): FormField {
  return {
    id: crypto.randomUUID(),
    name: "",
    key: "",
    type: "text",
    required: true,
    value: "",
    helpText: null,
    options: [],
    dependenceFormId: null,
    switch: null,
  };
}

export function newForm(name = "Novo formulário"): FormDefinition {
  return { id: crypto.randomUUID(), name, fields: [newField()] };
}

/** Copia um formulário base com identificadores novos, para poder ser usado mais de uma vez. */
export function copyForm(form: FormDefinition): FormDefinition {
  return {
    ...form,
    id: crypto.randomUUID(),
    fields: copyFields(form.fields),
  };
}

/** "Número do cliente" passa a "numeroDoCliente". */
export function keyFromName(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const key = words
    .map((word, index) => (index === 0 ? word : word[0]!.toUpperCase() + word.slice(1)))
    .join("");
  return (/^\d/.test(key) ? `campo${key}` : key).slice(0, 60);
}

/** Troca de lugar com o elemento vizinho. Nas pontas, devolve a lista como está. */
export function move<T>(items: T[], index: number, step: -1 | 1): T[] {
  const target = index + step;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target]!, copy[index]!];
  return copy;
}
