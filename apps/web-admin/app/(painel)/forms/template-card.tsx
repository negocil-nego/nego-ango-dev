"use client";

import { FormPreview } from "@nego-ango/flow-editor";
import type { FormDefinition } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  FieldList,
  Notice,
  Panel,
  TextField,
  api,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

/** Cria, altera ou elimina um formulário base. */
export function TemplateCard({
  initial,
  isNew = false,
  readOnly = false,
  onDone,
}: {
  initial: FormDefinition;
  isNew?: boolean;
  readOnly?: boolean;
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
      <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-4">
        <TextField
          label="Nome"
          maxLength={120}
          value={form.name}
          onChange={(event) => change({ ...form, name: event.target.value })}
        />
        <FieldList fields={form.fields} onChange={(fields) => change({ ...form, fields })} />
      </fieldset>
      {action.error && <Notice>{action.error}</Notice>}
      {saved && <Notice tone="good">Formulário guardado.</Notice>}
      <div className="flex gap-2">
        {!readOnly && (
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
        )}
        <FormPreview name={form.name} forms={[form]} />
        {readOnly ? null : isNew ? (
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
