"use client";

import type { FormField } from "../api/types";
import { SelectField } from "../ui";
import { isChoice } from "./options";

/** Escolhe o campo que tem de estar preenchido antes deste (dependenceFormId). */
export function DependenceField({
  field,
  previous,
  onChange,
}: {
  field: FormField;
  previous: FormField[];
  onChange: (field: FormField) => void;
}) {
  const isSwitch = field.type === "switch";
  const candidates = isSwitch ? previous.filter(isChoice) : previous;
  return (
    <SelectField
      label={isSwitch ? "Muda com o campo" : "Só se preenche depois de"}
      hint="Aparecem aqui os campos que estão antes deste."
      value={field.dependenceFormId ?? ""}
      onChange={(event) => onChange({ ...field, dependenceFormId: event.target.value || null })}
    >
      <option value="">{isSwitch ? "Escolha um campo" : "Não depende de nenhum"}</option>
      {candidates.map(({ id, name }) => (
        <option key={id} value={id}>
          {name || "Campo sem nome"}
        </option>
      ))}
    </SelectField>
  );
}
