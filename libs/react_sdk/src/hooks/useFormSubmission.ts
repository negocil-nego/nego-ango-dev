import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { asNegoAngoError } from "../client/index.js";
import type { NegoAngoError } from "../client/index.js";
import { clearStaleChoices, fieldStates } from "../dependence.js";
import type { ServiceForm, Submission } from "../types.js";
import { validateForm } from "../validation.js";
import { createIdempotencyKey } from "./idempotencyKey.js";

export interface FormSubmissionOptions {
  form: ServiceForm;
  /** Mostra o formulário mas não deixa enviar. */
  testMode?: boolean;
  onSubmit: (values: Record<string, string>, idempotencyKey: string) => Promise<Submission>;
  onDone: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Guarda os valores e os erros de um formulário, valida-o e envia-o. */
export function useFormSubmission(options: FormSubmissionOptions) {
  const { form, testMode, onSubmit, onDone, onError } = options;
  const [values, setValues] = useState<Record<string, string>>(() =>
    clearStaleChoices(
      form,
      Object.fromEntries(form.fields.map((field) => [field.key, field.value ?? ""])),
    ),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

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
      Object.fromEntries(Object.entries(current).filter(([name]) => next[name] === values[name])),
    );
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sendingRef.current || testMode) return;

    const { errors: found, values: clean } = validateForm(form, values);
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length > 0) return;

    idempotencyKey.current ??= createIdempotencyKey();
    sendingRef.current = true;
    setSending(true);
    try {
      const submission = await onSubmit(clean, idempotencyKey.current);
      if (mounted.current) onDone(submission);
    } catch (reason) {
      if (!mounted.current) return;
      const error = asNegoAngoError(reason);
      setErrors(error.fieldErrors);
      setFailure(error.message);
      onError?.(error);
    } finally {
      sendingRef.current = false;
      if (mounted.current) setSending(false);
    }
  }

  return { values, states: fieldStates(form, values), errors, failure, sending, change, submit };
}
