import { useStyles } from "../styles/index.js";
import type { FormField } from "../types.js";
import { FieldInput } from "./FieldInput.js";

interface FieldProps {
  id: string;
  field: FormField;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

export function Field({ id, field, value, error, disabled, onChange }: FieldProps) {
  const styles = useStyles();
  const describedBy =
    [field.helpText && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const input = {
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
      <FieldInput field={field} input={input} onChange={onChange} />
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
