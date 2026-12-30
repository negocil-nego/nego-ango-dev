import type { FieldOption, FormField } from "../api/types";

export function newOption(label = ""): FieldOption {
  return { id: crypto.randomUUID(), label, value: valueFromLabel(label) };
}

/** "ZAP Básico" passa a "ZAP_BASICO". */
export function valueFromLabel(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
    .join("_");
}

/** O valor acompanha o nome até alguém o escrever à mão. */
export function renameOption(option: FieldOption, label: string): FieldOption {
  const automatic = option.value === "" || option.value === valueFromLabel(option.label);
  return { ...option, label, value: automatic ? valueFromLabel(label) : option.value };
}

export function isChoice(field: FormField): boolean {
  return field.type === "select" || field.type === "switch";
}

/** Todas as opções que um campo pode mostrar. */
export function optionsOf(field: FormField | undefined): FieldOption[] {
  if (field?.type === "select") return field.options ?? [];
  if (field?.type === "switch") return (field.switch ?? []).flatMap(({ options }) => options);
  return [];
}

/** Dá um identificador às opções que foram criadas antes de o terem. */
export function withIds(options: FieldOption[] | null | undefined): FieldOption[] {
  return (options ?? []).map((option) =>
    option.id ? option : { ...option, id: crypto.randomUUID() },
  );
}
