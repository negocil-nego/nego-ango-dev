"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { createClient, NegoAngoError } from "./client.js";
import { styles } from "./styles.js";
import type { FormField, Project, Service, ServiceForm, Submission } from "./types.js";
import { normalizeValue, validateField } from "./validation.js";

export interface NegoAngoFlowProps {
  projectId: string;
  apiKey: string;
  /** Senha gerada com a chave do projecto. Nunca a senha da sua conta. */
  apiPassword: string;
  /** Endereço do backend da plataforma. */
  baseUrl: string;
  /** Dados seus, devolvidos no webhook junto com a submissão. */
  metadata?: Record<string, string>;
  className?: string;
  style?: CSSProperties;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

type LoadState =
  | { status: "loading" }
  | { status: "failed"; error: NegoAngoError }
  | { status: "ready"; project: Project };

function asNegoAngoError(error: unknown): NegoAngoError {
  return error instanceof NegoAngoError
    ? error
    : new NegoAngoError("server", "Ocorreu um erro inesperado.");
}

export function NegoAngoFlow({
  projectId,
  apiKey,
  apiPassword,
  baseUrl,
  metadata,
  className,
  style,
  onLoaded,
  onSubmitted,
  onError,
}: NegoAngoFlowProps) {
  const client = useMemo(
    () => createClient({ projectId, apiKey, apiPassword, baseUrl }),
    [projectId, apiKey, apiPassword, baseUrl],
  );

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [service, setService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const callbacks = useRef({ onLoaded, onError });
  useEffect(() => {
    callbacks.current = { onLoaded, onError };
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    setService(null);
    setForm(null);
    setSubmitted(false);

    client.getProject(controller.signal).then(
      (project) => {
        if (controller.signal.aborted) return;
        setState({ status: "ready", project });
        callbacks.current.onLoaded?.(project);
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        const error = asNegoAngoError(reason);
        setState({ status: "failed", error });
        callbacks.current.onError?.(error);
      },
    );
    return () => controller.abort();
  }, [client, attempt]);

  function chooseService(next: Service | null) {
    setService(next);
    setForm(next?.forms.length === 1 ? next.forms[0]! : null);
    setSubmitted(false);
  }

  function goBack() {
    if (form && service && service.forms.length > 1) setForm(null);
    else chooseService(null);
  }

  function content() {
    if (state.status === "loading") return <p role="status">A carregar…</p>;

    if (state.status === "failed") {
      return (
        <div role="alert">
          <p>{state.error.message}</p>
          <button type="button" style={styles.secondary} onClick={() => setAttempt((n) => n + 1)}>
            Tentar novamente
          </button>
        </div>
      );
    }

    if (submitted) {
      return (
        <div role="status">
          <p>Pedido enviado.</p>
          <button type="button" style={styles.secondary} onClick={() => chooseService(null)}>
            Fazer outro pedido
          </button>
        </div>
      );
    }

    if (service && form) {
      return (
        <>
          <Header title={`${service.name}: ${form.name}`} onBack={goBack} />
          <FormView
            key={`${service.id}:${form.id}`}
            form={form}
            onSubmit={(values, idempotencyKey) =>
              client.submit(
                { serviceId: service.id, formId: form.id, values, metadata },
                idempotencyKey,
              )
            }
            onDone={(submission) => {
              setSubmitted(true);
              onSubmitted?.(submission);
            }}
            onError={onError}
          />
        </>
      );
    }

    if (service) {
      return (
        <>
          <Header title={service.name} onBack={goBack} />
          {service.forms.length === 0 && <p>Este serviço ainda não tem formulários.</p>}
          <div style={styles.grid}>
            {service.forms.map((item) => (
              <button key={item.id} type="button" style={styles.card} onClick={() => setForm(item)}>
                {item.name}
              </button>
            ))}
          </div>
        </>
      );
    }

    const groups = state.project.groups.filter((group) => group.services.length > 0);
    if (groups.length === 0) return <p>Este projecto ainda não tem serviços.</p>;

    return groups.map((group) => (
      <section key={group.id} aria-label={group.name}>
        <h3 style={styles.title}>{group.name}</h3>
        <div style={styles.grid}>
          {group.services.map((item) => (
            <button
              key={item.id}
              type="button"
              style={styles.card}
              onClick={() => chooseService(item)}
            >
              {item.logo && <img src={item.logo} alt="" style={styles.logo} />}
              {item.name}
            </button>
          ))}
        </div>
      </section>
    ));
  }

  return (
    <div className={className} style={{ ...styles.root, ...style }}>
      {content()}
    </div>
  );
}

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div style={styles.header}>
      <button type="button" style={styles.secondary} onClick={onBack}>
        Voltar
      </button>
      <h3 style={styles.title}>{title}</h3>
    </div>
  );
}

interface FormViewProps {
  form: ServiceForm;
  onSubmit: (values: Record<string, string>, idempotencyKey: string) => Promise<Submission>;
  onDone: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

function createIdempotencyKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function FormView({ form, onSubmit, onDone, onError }: FormViewProps) {
  const idPrefix = useId();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(form.fields.map((field) => [field.key, field.value ?? ""])),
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
    setValues((current) => ({ ...current, [key]: value }));
    setErrors(({ [key]: _removed, ...rest }) => rest);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sendingRef.current) return;

    const found: Record<string, string> = {};
    const clean: Record<string, string> = {};
    for (const field of form.fields) {
      const raw = values[field.key] ?? "";
      const message = validateField(field, raw);
      if (message) found[field.key] = message;
      clean[field.key] = normalizeValue(field, raw);
    }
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

  return (
    <form onSubmit={submit} noValidate>
      {form.fields.map((field) => (
        <Field
          key={field.id}
          id={`${idPrefix}-${field.key}`}
          field={field}
          value={values[field.key] ?? ""}
          error={errors[field.key]}
          disabled={sending}
          onChange={(value) => change(field.key, value)}
        />
      ))}
      {failure && (
        <p role="alert" style={styles.error}>
          {failure}
        </p>
      )}
      <button type="submit" style={styles.primary} disabled={sending}>
        {sending ? "A enviar…" : "Enviar"}
      </button>
    </form>
  );
}

interface FieldProps {
  id: string;
  field: FormField;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

function Field({ id, field, value, error, disabled, onChange }: FieldProps) {
  const describedBy =
    [field.helpText && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = {
    id,
    value,
    disabled,
    required: field.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    style: styles.input,
  };

  return (
    <div style={styles.field}>
      <label htmlFor={id}>
        {field.name}
        {!field.required && " (opcional)"}
      </label>
      {field.type === "select" ? (
        <select {...shared} onChange={(event) => onChange(event.target.value)}>
          <option value="">Escolha uma opção</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          type="text"
          inputMode={field.type === "text" ? "text" : "decimal"}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {field.helpText && (
        <small id={`${id}-help`} style={styles.help}>
          {field.helpText}
        </small>
      )}
      {error && (
        <small id={`${id}-error`} style={styles.error}>
          {error}
        </small>
      )}
    </div>
  );
}
