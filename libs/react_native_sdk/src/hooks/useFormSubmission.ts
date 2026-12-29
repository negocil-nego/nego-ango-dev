import { useEffect, useRef, useState } from 'react';
import { asNegoAngoError } from '../client';
import type { NegoAngoError } from '../client';
import type { ServiceForm, Submission } from '../types';
import { validateForm } from '../validation';
import { createIdempotencyKey } from './idempotencyKey';

export interface FormSubmissionOptions {
  form: ServiceForm;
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
  onSendingChange,
  onSubmit,
  onDone,
  onError,
}: FormSubmissionOptions) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      form.fields.map((field) => [field.key, field.value ?? ''])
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
    setValues((current) => ({ ...current, [key]: value }));
    setErrors(({ [key]: _removed, ...others }) => others);
    setFailure(null);
  }

  async function submit() {
    if (sendingRef.current) return;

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

  return { values, errors, failure, change, submit };
}
