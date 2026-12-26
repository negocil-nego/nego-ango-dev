"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { asNegoAngoError } from "./client.js";
import type { NegoAngoError } from "./client.js";
import { styles } from "./styles.js";
import type {
  FormField,
  Project,
  Service,
  ServiceForm,
  Submission,
  SubmissionInput,
} from "./types.js";
import { normalizeValue, validateField } from "./validation.js";

export interface FlowViewProps {
  project: Project;
  /** Completa os logótipos com caminho relativo, como "/logos/ende.png". */
  baseUrl?: string;
  onSubmit: (input: SubmissionInput, idempotencyKey: string) => Promise<Submission>;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/**
 * As telas do fluxo, sem saber de onde vêm os dados. O NegoAngoFlow usa-as com o backend e
 * o editor da plataforma usa-as na pré-visualização.
 */
export function FlowView({ project, baseUrl, onSubmit, onSubmitted, onError }: FlowViewProps) {
  const [service, setService] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function chooseService(next: Service | null) {
    setService(next);
    setForm(next?.forms.length === 1 ? next.forms[0]! : null);
    setSubmitted(false);
  }

  function goBack() {
    if (form && service && service.forms.length > 1) setForm(null);
    else chooseService(null);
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
            onSubmit({ serviceId: service.id, formId: form.id, values }, idempotencyKey)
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

  const groups = project.groups.filter((group) => group.services.length > 0);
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
            {item.logo && <img src={logoUrl(item.logo, baseUrl)} alt="" style={styles.logo} />}
            {item.name}
          </button>
        ))}
      </div>
    </section>
  ));
}

function logoUrl(logo: string, baseUrl = ""): string {
  return logo.startsWith("/") ? baseUrl.replace(/\/+$/, "") + logo : logo;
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
