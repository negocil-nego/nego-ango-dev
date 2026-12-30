"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { errorMessage, fieldErrorsOf } from "../api/client";
import type { FormDefinition, Service, ServiceGroup, ServiceInput } from "../api/types";
import { Button, Notice } from "../ui";
import { FormBuilder } from "./FormBuilder";
import { ServiceFields } from "./ServiceFields";
import type { ServiceDetails } from "./ServiceFields";

/** Cria ou altera um serviço. Serve os clientes e o administrador. */
export function ServiceEditor({
  service,
  groups,
  templates,
  readOnly = false,
  onSave,
  preview,
}: {
  service?: Service;
  groups: ServiceGroup[];
  templates: FormDefinition[];
  readOnly?: boolean;
  onSave: (input: ServiceInput) => Promise<void>;
  /** Botão para experimentar o serviço tal como está no ecrã, antes de guardar. */
  preview?: (input: ServiceInput) => ReactNode;
}) {
  const [details, setDetails] = useState<ServiceDetails>({
    name: service?.name ?? "",
    groupId: service?.groupId ?? "",
    logo: service?.logo ?? null,
    value: service?.value ?? null,
  });
  const [forms, setForms] = useState(service?.forms ?? []);
  const [failure, setFailure] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const errors = fieldErrorsOf(failure);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFailure(null);
    try {
      await onSave({ ...details, forms });
    } catch (error) {
      setFailure(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <ServiceFields
          details={details}
          groups={groups}
          errors={errors}
          disabled={readOnly}
          onChange={setDetails}
        />
        <div>
          <h2 className="mb-3 font-semibold">Formulários</h2>
          <FormBuilder
            forms={forms}
            templates={templates}
            onChange={setForms}
            disabled={readOnly}
          />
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
      {/* Fora do form, porque a pré-visualização tem um form próprio. */}
      {preview?.({ ...details, forms })}
    </div>
  );
}
