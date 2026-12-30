import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { isChoice } from "../dependence.js";
import type { FieldState } from "../dependence.js";
import type { FormField } from "../types.js";

interface FieldInputProps {
  field: FormField;
  state: FieldState;
  /** Atributos iguais na lista e na caixa de texto. */
  input: Pick<
    InputHTMLAttributes<HTMLElement>,
    "id" | "value" | "disabled" | "required" | "aria-invalid" | "aria-describedby" | "style"
  >;
  onChange: (value: string) => void;
}

/** Uma lista de opções ou uma caixa de texto, conforme o tipo do campo. */
export function FieldInput({ field, state, input, onChange }: FieldInputProps) {
  const waiting = state.ready ? undefined : `Preencha primeiro “${state.waitingFor}”`;
  if (isChoice(field)) {
    return (
      <select {...input} onChange={(event) => onChange(event.target.value)}>
        <option value="">{waiting ?? "Escolha uma opção"}</option>
        {state.options.map((option) => (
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
      placeholder={waiting}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
