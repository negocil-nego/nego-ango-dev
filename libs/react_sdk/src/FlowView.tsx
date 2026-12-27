"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { asNegoAngoError } from "./client.js";
import type { NegoAngoError } from "./client.js";
import { useStyles } from "./styles.js";
import { ThemeContext, useSelectedTheme } from "./theme.js";
import type { ThemeProps } from "./theme.js";
import type {
  FormField,
  Project,
  Service,
  ServiceForm,
  Submission,
  SubmissionInput,
} from "./types.js";
import { normalizeValue, validateField } from "./validation.js";

export interface FlowViewProps extends ThemeProps {
  project: Project;
  /** Completa os logótipos com caminho relativo, como "/logos/ande.png". */
  baseUrl?: string;
  onSubmit: (input: SubmissionInput, idempotencyKey: string) => Promise<Submission>;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
  className?: string;
  style?: CSSProperties;
}

interface FlowPanelProps extends ThemeProps {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** O painel onde as telas aparecem. Dá o tema a tudo o que tem dentro. */
export function FlowPanel({ className, style, children, ...themes }: FlowPanelProps) {
  const theme = useSelectedTheme(themes);
  return (
    <ThemeContext.Provider value={theme}>
      <Panel className={className} style={style}>
        {children}
      </Panel>
    </ThemeContext.Provider>
  );
}

function Panel({ className, style, children }: Omit<FlowPanelProps, keyof ThemeProps>) {
  const styles = useStyles();
  return (
    <div className={className} style={{ ...styles.root, ...style }}>
      {children}
    </div>
  );
}

/**
 * As telas do fluxo, sem saber de onde vêm os dados. O NegoAngoFlow usa-as com o backend e
 * o editor da plataforma usa-as na pré-visualização.
 */
export function FlowView({
  className,
  style,
  theme,
  darkTheme,
  themeMode,
  ...screens
}: FlowViewProps) {
  return (
    <FlowPanel
      className={className}
      style={style}
      theme={theme}
      darkTheme={darkTheme}
      themeMode={themeMode}
    >
      <Screens {...screens} />
    </FlowPanel>
  );
}

function Screens({
  project,
  baseUrl,
  onSubmit,
  onSubmitted,
  onError,
}: Omit<FlowViewProps, "className" | "style" | keyof ThemeProps>) {
  const styles = useStyles();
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
      <div role="status" style={styles.message}>
        <svg aria-hidden viewBox="0 0 48 48" style={styles.symbol}>
          <circle cx="24" cy="24" r="22" />
          <path d="m16 24 6 6 11-12" />
        </svg>
        <p style={styles.title}>Pedido enviado.</p>
        <button type="button" style={styles.secondary} onClick={() => chooseService(null)}>
          Fazer outro pedido
        </button>
      </div>
    );
  }

  if (service && form) {
    return (
      <>
        <Header service={service} subtitle={form.name} baseUrl={baseUrl} onBack={goBack} />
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
        <Header
          service={service}
          subtitle={
            service.forms.length === 0
              ? "Este serviço ainda não tem formulários."
              : "Escolha o tipo de pedido."
          }
          baseUrl={baseUrl}
          onBack={goBack}
        />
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

  return (
    <>
      <h3 style={styles.title}>O que pretende fazer?</h3>
      <p style={styles.subtitle}>Escolha um serviço para preencher o pedido.</p>
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name} style={styles.group}>
          <h4 style={styles.groupName}>{group.name}</h4>
          <div style={styles.grid}>
            {group.services.map((item) => (
              <button
                key={item.id}
                type="button"
                style={styles.card}
                onClick={() => chooseService(item)}
              >
                <Logo service={item} baseUrl={baseUrl} />
                {item.name}
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function logoUrl(logo: string, baseUrl = ""): string {
  return logo.startsWith("/") ? baseUrl.replace(/\/+$/, "") + logo : logo;
}

function Logo({ service, baseUrl }: { service: Service; baseUrl?: string }) {
  const styles = useStyles();
  if (!service.logo) return null;
  return (
    <span style={styles.logo}>
      <img src={logoUrl(service.logo, baseUrl)} alt="" style={styles.logoImage} />
    </span>
  );
}

function Header({
  service,
  subtitle,
  baseUrl,
  onBack,
}: {
  service: Service;
  subtitle: string;
  baseUrl?: string;
  onBack: () => void;
}) {
  const styles = useStyles();
  return (
    <>
      <button type="button" style={styles.back} onClick={onBack}>
        <span aria-hidden>‹ </span>Voltar
      </button>
      <div style={styles.heading}>
        <Logo service={service} baseUrl={baseUrl} />
        <div>
          <h3 style={styles.title}>{service.name}</h3>
          <p style={styles.subtitle}>{subtitle}</p>
        </div>
      </div>
    </>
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
  const styles = useStyles();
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
  const styles = useStyles();
  const describedBy =
    [field.helpText && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = {
    id,
    value,
    disabled,
    required: field.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    style: error ? { ...styles.input, borderColor: styles.error.color } : styles.input,
  };

  return (
    <div style={styles.field}>
      <label htmlFor={id} style={styles.label}>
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
