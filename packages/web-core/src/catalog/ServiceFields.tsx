"use client";

import type { ServiceGroup, ServiceInput } from "../api/types";
import { SelectField, TextField } from "../ui";

export type ServiceDetails = Omit<ServiceInput, "forms">;

interface ServiceFieldsProps {
  details: ServiceDetails;
  groups: ServiceGroup[];
  errors: Record<string, string>;
  disabled: boolean;
  onChange: (details: ServiceDetails) => void;
}

/** O nome, o grupo, o código e o logótipo de um serviço. */
export function ServiceFields(props: ServiceFieldsProps) {
  const { details, groups, errors, disabled, onChange } = props;
  return (
    <fieldset disabled={disabled} className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Nome do serviço"
        required
        maxLength={120}
        value={details.name}
        error={errors.name}
        onChange={(event) => onChange({ ...details, name: event.target.value })}
      />
      <SelectField
        label="Grupo"
        required
        value={details.groupId}
        error={errors.groupId}
        onChange={(event) => onChange({ ...details, groupId: event.target.value })}
      >
        <option value="">Escolha um grupo</option>
        {groups.map((group) => (
          <option key={group.id} value={group.id}>
            {group.name}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Código"
        hint="Opcional. Identifica o serviço nas integrações, como ZAP_SATELITE."
        maxLength={60}
        value={details.value ?? ""}
        error={errors.value}
        onChange={(event) => onChange({ ...details, value: event.target.value.trim() || null })}
      />
      <TextField
        label="Endereço do logótipo"
        hint="Opcional. Um endereço https:// de uma imagem."
        maxLength={500}
        value={details.logo ?? ""}
        error={errors.logo}
        onChange={(event) => onChange({ ...details, logo: event.target.value.trim() || null })}
      />
    </fieldset>
  );
}
