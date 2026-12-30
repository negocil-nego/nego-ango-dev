import { fieldStates } from './dependence';
import type { FieldOption, FormField, ServiceForm } from './types';

/** Aceita vírgula ou ponto como separador decimal e devolve o valor com ponto. */
export function normalizeValue(field: FormField, raw: string): string {
  const value = raw.trim();
  if (field.type !== 'number' && field.type !== 'amount') return value;
  return value.replace(/\s/g, '').replace(',', '.');
}

/** `options` são as opções visíveis. Só é preciso indicá-las num campo switch. */
export function validateField(
  field: FormField,
  raw: string,
  options: FieldOption[] = field.options ?? []
): string | null {
  const value = normalizeValue(field, raw);
  if (value === '') return field.required ? 'Preencha este campo.' : null;

  switch (field.type) {
    case 'number':
      return /^-?\d+(\.\d+)?$/.test(value) ? null : 'Indique um número válido.';
    case 'amount':
      return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0
        ? null
        : 'Indique um valor válido, sem separador de milhares. Por exemplo: 1500,00.';
    case 'select':
    case 'switch':
      return options.some((option) => option.value === value)
        ? null
        : 'Escolha uma opção.';
    default:
      return null;
  }
}

export interface FormCheck {
  /** Mensagens por campo. Vazio quando está tudo certo. */
  errors: Record<string, string>;
  /** Valores prontos a enviar. */
  values: Record<string, string>;
}

/** Valida os campos e prepara os valores para o envio. Ignora os que ainda não se podem preencher. */
export function validateForm(
  form: ServiceForm,
  input: Record<string, string>
): FormCheck {
  const errors: Record<string, string> = {};
  const values: Record<string, string> = {};
  const states = fieldStates(form, input);
  for (const field of form.fields) {
    const state = states.get(field.id)!;
    if (!state.ready) continue;
    const raw = input[field.key] ?? '';
    const message = validateField(field, raw, state.options);
    if (message) errors[field.key] = message;
    values[field.key] = normalizeValue(field, raw);
  }
  return { errors, values };
}
