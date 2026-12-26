"use client";

import type { FormDefinition } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  EmptyState,
  FieldList,
  Loading,
  Notice,
  PageHeader,
  Panel,
  TextField,
  api,
  errorMessage,
  newForm,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

export function FormTemplates() {
  const { data: forms, error, mutate } = useApi<FormDefinition[]>("/admin/forms");
  const [creating, setCreating] = useState<FormDefinition | null>(null);

  return (
    <>
      <PageHeader
        title="Formulários base"
        description="Modelos que se copiam para os serviços. Alterar um modelo não muda os serviços que já o usam."
        actions={
          <Button
            variant="primary"
            disabled={creating !== null}
            onClick={() => setCreating(newForm(""))}
          >
            Novo formulário
          </Button>
        }
      />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!forms && !error && <Loading />}
      {forms?.length === 0 && !creating && <EmptyState title="Ainda não há formulários base" />}
      <div className="grid gap-4 lg:grid-cols-2">
        {creating && (
          <TemplateCard
            key={creating.id}
            initial={creating}
            isNew
            onDone={async () => {
              await mutate();
              setCreating(null);
            }}
          />
        )}
        {forms?.map((form) => (
          <TemplateCard key={form.id} initial={form} onDone={async () => void (await mutate())} />
        ))}
      </div>
    </>
  );
}

function TemplateCard({
  initial,
  isNew = false,
  onDone,
}: {
  initial: FormDefinition;
  isNew?: boolean;
  onDone: () => Promise<void>;
}) {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const action = useAction();
  const path = isNew ? "/admin/forms" : `/admin/forms/${initial.id}`;

  function change(next: FormDefinition) {
    setSaved(false);
    setForm(next);
  }

  return (
    <Panel className="flex flex-col gap-4 self-start">
      <TextField
        label="Nome"
        maxLength={120}
        value={form.name}
        onChange={(event) => change({ ...form, name: event.target.value })}
      />
      <FieldList fields={form.fields} onChange={(fields) => change({ ...form, fields })} />
      {action.error && <Notice>{action.error}</Notice>}
      {saved && <Notice tone="good">Formulário guardado.</Notice>}
      <div className="flex gap-2">
        <Button
          small
          variant="primary"
          disabled={action.busy}
          onClick={() =>
            void action
              .run(async () => {
                await api(path, isNew ? "POST" : "PUT", { name: form.name, fields: form.fields });
                await onDone();
              })
              .then(setSaved)
          }
        >
          Guardar
        </Button>
        {isNew ? (
          <Button small onClick={() => void onDone()}>
            Cancelar
          </Button>
        ) : (
          <ConfirmButton
            confirmLabel="Eliminar mesmo?"
            disabled={action.busy}
            onConfirm={() =>
              void action.run(async () => {
                await api(path, "DELETE");
                await onDone();
              })
            }
          >
            Eliminar
          </ConfirmButton>
        )}
      </div>
    </Panel>
  );
}
