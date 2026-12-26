"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { errorMessage, fieldErrorsOf } from "../api/client";
import type { FormDefinition, Service, ServiceGroup, ServiceInput } from "../api/types";
import { Button, Notice, SelectField, TextField } from "../ui";
import { FormBuilder } from "./FormBuilder";

/** Cria ou altera um serviço. Serve os clientes e o administrador. */
export function ServiceEditor({
  service,
  groups,
  templates,
  readOnly = false,
  onSave,
}: {
  service?: Service;
  groups: ServiceGroup[];
  templates: FormDefinition[];
  readOnly?: boolean;
  onSave: (input: ServiceInput) => Promise<void>;
}) {
  const [name, setName] = useState(service?.name ?? "");
  const [groupId, setGroupId] = useState(service?.groupId ?? "");
  const [logo, setLogo] = useState(service?.logo ?? "");
  const [forms, setForms] = useState(service?.forms ?? []);
  const [failure, setFailure] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const errors = fieldErrorsOf(failure);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFailure(null);
    try {
      await onSave({ name, groupId, logo: logo.trim() || null, forms });
    } catch (error) {
      setFailure(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <fieldset disabled={readOnly} className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Nome do serviço"
          required
          maxLength={120}
          value={name}
          error={errors.name}
          onChange={(event) => setName(event.target.value)}
        />
        <SelectField
          label="Grupo"
          required
          value={groupId}
          error={errors.groupId}
          onChange={(event) => setGroupId(event.target.value)}
        >
          <option value="">Escolha um grupo</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>
              {group.name}
            </option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <TextField
            label="Endereço do logótipo"
            hint="Opcional. Um endereço https:// de uma imagem."
            maxLength={500}
            value={logo}
            error={errors.logo}
            onChange={(event) => setLogo(event.target.value)}
          />
        </div>
      </fieldset>
      <div>
        <h2 className="mb-3 font-semibold">Formulários</h2>
        <FormBuilder forms={forms} templates={templates} onChange={setForms} disabled={readOnly} />
      </div>
      {failure !== null && (
        <Notice>
          {errorMessage(failure)}
          {Object.keys(errors).some((key) => key.startsWith("forms")) &&
            " Há um formulário ou campo sem nome, ou com uma chave inválida."}
        </Notice>
      )}
      {!readOnly && (
        <Button type="submit" variant="primary" disabled={saving} className="self-start">
          {saving ? "A guardar…" : "Guardar"}
        </Button>
      )}
    </form>
  );
}
