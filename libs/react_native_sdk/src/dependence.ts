import type { FieldOption, FormField, ServiceForm } from './types';

/** O que um campo mostra, conforme o que já foi preenchido nos outros. */
export interface FieldState {
  /** Falso enquanto o campo de que depende estiver por preencher. */
  ready: boolean;
  /** Nome do campo de que depende. */
  waitingFor?: string;
  /** Opções a mostrar. Num switch, são as da opção escolhida no campo de que depende. */
  options: FieldOption[];
}

type Values = Record<string, string>;

/** O estado de cada campo, pelo seu id. */
export function fieldStates(
  form: ServiceForm,
  values: Values
): Map<string, FieldState> {
  const states = new Map<string, FieldState>();
  const filled = new Set<string>();
  const chosen = new Map<string, FieldOption>();

  // Um campo só depende de campos anteriores, por isso basta percorrer a lista uma vez.
  for (const field of form.fields) {
    const parentId = field.dependenceFormId;
    const ready = !parentId || filled.has(parentId);
    const options = optionsOf(
      field,
      parentId ? chosen.get(parentId) : undefined
    );
    const waitingFor = form.fields.find(({ id }) => id === parentId)?.name;
    states.set(field.id, { ready, waitingFor, options });

    const value = (values[field.key] ?? '').trim();
    if (!ready || value === '') continue;
    if (!isChoice(field)) {
      filled.add(field.id);
      continue;
    }
    const option = options.find((candidate) => candidate.value === value);
    if (option) {
      filled.add(field.id);
      chosen.set(field.id, option);
    }
  }
  return states;
}

/** Limpa as escolhas de um switch que deixaram de existir quando mudou o campo de que depende. */
export function clearStaleChoices(form: ServiceForm, values: Values): Values {
  const states = fieldStates(form, values);
  const next = { ...values };
  for (const field of form.fields) {
    const exists = states
      .get(field.id)
      ?.options.some(({ value }) => value === values[field.key]);
    if (field.type === 'switch' && !exists) next[field.key] = '';
  }
  return next;
}

export function isChoice(field: FormField): boolean {
  return field.type === 'select' || field.type === 'switch';
}

function optionsOf(
  field: FormField,
  chosen: FieldOption | undefined
): FieldOption[] {
  if (field.type === 'select') return field.options ?? [];
  if (field.type !== 'switch' || !chosen) return [];
  // As opções antigas não têm id. Nessas, vale o valor.
  const reference = chosen.id ?? chosen.value;
  return (
    field.switch?.find(({ optionId }) => optionId === reference)?.options ?? []
  );
}
