"use client";

import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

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
      <input
        className={`${controlClass} h-10`}
        {...describe(id, { label, hint, error })}
        {...props}
      />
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
      <select
        className={`${controlClass} h-10`}
        {...describe(id, { label, hint, error })}
        {...props}
      />
    </Labelled>
  );
}
