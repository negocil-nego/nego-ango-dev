import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import type { FormField } from "../types.js";

interface FieldInputProps {
  field: FormField;
  /** Atributos iguais na lista e na caixa de texto. */
  input: Pick<
    InputHTMLAttributes<HTMLElement>,
    "id" | "value" | "disabled" | "required" | "aria-invalid" | "aria-describedby" | "style"
  >;
  onChange: (value: string) => void;
}

/** Uma lista de opções ou uma caixa de texto, conforme o tipo do campo. */
export function FieldInput({ field, input, onChange }: FieldInputProps) {
  if (field.type === "select") {
    return (
      <select {...input} onChange={(event) => onChange(event.target.value)}>
        <option value="">Escolha uma opção</option>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <input
      {...input}
      type="text"
      inputMode={field.type === "text" ? "text" : "decimal"}
      autoComplete="off"
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
