import { useEffect, useRef, useState } from 'react';
import { asNegoAngoError } from '../client';
import type { NegoAngoError } from '../client';
import { clearStaleChoices, fieldStates } from '../dependence';
import type { ServiceForm, Submission } from '../types';
import { validateForm } from '../validation';
import { createIdempotencyKey } from './idempotencyKey';

export interface FormSubmissionOptions {
  form: ServiceForm;
  /** Mostra o formulário mas não deixa enviar. */
  testMode?: boolean;
  onSendingChange: (sending: boolean) => void;
  onSubmit: (
    formId: string,
    values: Record<string, string>,
    idempotencyKey: string
  ) => Promise<Submission>;
  onDone: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Guarda os valores e os erros de um formulário, valida-o e envia-o. */
export function useFormSubmission({
  form,
  testMode,
  onSendingChange,
  onSubmit,
  onDone,
  onError,
}: FormSubmissionOptions) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    clearStaleChoices(
      form,
      Object.fromEntries(
        form.fields.map((field) => [field.key, field.value ?? ''])
      )
    )
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);

  // Repetir o mesmo envio usa a mesma chave, para o backend não o registar duas vezes.
  const idempotencyKey = useRef<string | null>(null);
  const sendingRef = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function change(key: string, value: string) {
    idempotencyKey.current = null;
    const update = (current: Record<string, string>) =>
      clearStaleChoices(form, { ...current, [key]: value });
    const next = update(values);
    setValues(update);
    // Um campo que mudou, ou que foi limpo por causa deste, deixa de ter erro.
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([name]) => next[name] === values[name])
      )
    );
    setFailure(null);
  }

  async function submit() {
    if (sendingRef.current || testMode) return;

    const { errors: found, values: clean } = validateForm(form, values);
    const valid = Object.keys(found).length === 0;
    setErrors(found);
    setFailure(valid ? null : 'Verifique os campos assinalados.');
    if (!valid) return;

    idempotencyKey.current ??= createIdempotencyKey();
    sendingRef.current = true;
    onSendingChange(true);
    try {
      const submission = await onSubmit(form.id, clean, idempotencyKey.current);
      if (mounted.current) onDone(submission);
    } catch (reason) {
      if (!mounted.current) return;
      const error = asNegoAngoError(reason);
      setErrors(error.fieldErrors);
      setFailure(error.message);
      onError?.(error);
    } finally {
      sendingRef.current = false;
      if (mounted.current) onSendingChange(false);
    }
  }

  const states = fieldStates(form, values);
  return { values, states, errors, failure, change, submit };
}
