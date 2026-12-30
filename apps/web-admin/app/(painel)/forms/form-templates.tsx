"use client";

import type { FormDefinition } from "@nego-ango/web-core";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  errorMessage,
  newForm,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { usePermissions } from "../_shell/use-permissions";
import { TemplateCard } from "./template-card";

export function FormTemplates() {
  const { data: forms, error, mutate } = useApi<FormDefinition[]>("/admin/forms");
  const canManage = usePermissions().can("FORMS_MANAGE");
  const [creating, setCreating] = useState<FormDefinition | null>(null);

  return (
    <>
      <PageHeader
        title="Formulários base"
        description="Modelos que se copiam para os serviços. Alterar um modelo não muda os serviços que já o usam."
        actions={
          canManage && (
            <Button
              variant="primary"
              disabled={creating !== null}
              onClick={() => setCreating(newForm(""))}
            >
              Novo formulário
            </Button>
          )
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
          <TemplateCard
            key={form.id}
            initial={form}
            readOnly={!canManage}
            onDone={async () => void (await mutate())}
          />
        ))}
      </div>
    </>
  );
}
