"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink hover:opacity-90",
  secondary: "border border-line bg-surface hover:border-accent",
  ghost: "text-muted hover:bg-accent-soft hover:text-ink",
  danger: "border border-line text-danger hover:bg-danger-soft",
};

/** Aspecto de botão para elementos que não são botões, como o Link. */
export function buttonClass(variant: ButtonVariant = "secondary", small = false) {
  const size = small ? "h-8 px-2.5 text-sm" : "h-10 px-4 text-sm";
  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition disabled:opacity-50 ${size} ${buttonStyles[variant]}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  small?: boolean;
}

export function Button({ variant, small, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${buttonClass(variant, small)} ${className}`} {...props} />;
}

const controlClass =
  "w-full rounded-md border border-line bg-surface px-3 text-sm aria-invalid:border-danger disabled:opacity-60";

interface LabelledProps {
  label: string;
  hint?: ReactNode;
  error?: string;
}

function Labelled({
  id,
  label,
  hint,
  error,
  children,
}: LabelledProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-hint`} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function describe(id: string, { hint, error }: LabelledProps) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": hint || error ? `${id}-hint` : undefined,
  };
}

export function TextField({
  label,
  hint,
  error,
  ...props
}: LabelledProps & Omit<InputHTMLAttributes<HTMLInputElement>, "id">) {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint} error={error}>
      <input className={`${controlClass} h-10`} {...describe(id, { label, hint, error })} {...props} />
    </Labelled>
  );
}

export function SelectField({
  label,
  hint,
  error,
  ...props
}: LabelledProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">) {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint} error={error}>
      <select className={`${controlClass} h-10`} {...describe(id, { label, hint, error })} {...props} />
    </Labelled>
  );
}

type Tone = "neutral" | "good" | "warn" | "bad";

const toneStyles: Record<Tone, string> = {
  neutral: "border-line text-muted",
  good: "border-transparent bg-accent-soft text-accent",
  warn: "border-signal/40 text-signal",
  bad: "border-transparent bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-xs font-medium ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}

export function Notice({ tone = "bad", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`rounded-md border px-4 py-3 text-sm ${toneStyles[tone]}`}
    >
      {children}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-line bg-surface p-5 ${className}`}>{children}</section>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <p role="status" className="py-12 text-center text-sm text-muted">
      A carregar…
    </p>
  );
}

/** Usa o dialog do browser, que já trata do foco e da tecla Escape. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-lg rounded-lg border border-line bg-surface p-6 text-ink backdrop:bg-black/40"
    >
      <h2 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

/** Pede um segundo clique antes de uma acção que não se pode desfazer. */
export function ConfirmButton({
  children,
  confirmLabel,
  onConfirm,
  disabled,
}: {
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <Button
      small
      variant="danger"
      disabled={disabled}
      onBlur={() => setAsking(false)}
      onClick={() => {
        if (asking) onConfirm();
        setAsking(!asking);
      }}
    >
      {asking ? confirmLabel : children}
    </Button>
  );
}

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex gap-2">
        <code className="flex h-10 min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap rounded-md border border-line bg-paper px-3 text-xs">
          {value}
        </code>
        <Button
          onClick={() => {
            void navigator.clipboard.writeText(value).then(() => setCopied(true));
          }}
        >
          {copied ? "Copiado" : "Copiar"}
        </Button>
      </div>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3 text-sm">
      <Button small disabled={page === 0} onClick={() => onChange(page - 1)}>
        Anterior
      </Button>
      <span>
        {page + 1} de {totalPages}
      </span>
      <Button small disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Seguinte
      </Button>
    </nav>
  );
}

export function formatDate(value: string) {
  return new Date(value).toLocaleString("pt-AO", { dateStyle: "short", timeStyle: "short" });
}
