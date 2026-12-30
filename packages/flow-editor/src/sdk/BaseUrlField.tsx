"use client";

import { platformUrl } from "@nego-ango/react";
import type { Project } from "@nego-ango/web-core";
import { CopyField, IconButton, Notice, api } from "@nego-ango/web-core";
import { useState } from "react";
import { BaseUrlForm } from "./BaseUrlForm";
import { backendUrl } from "./backend-url";
import { useAction } from "./useAction";

interface BaseUrlFieldProps {
  project: Project;
  onProjectChange: (project: Project) => void;
}

const optional = "Não precisa de estar no código: os SDKs lêem-no do projecto.";
/** Um backend de testes, no computador, não é o da plataforma que os SDKs conhecem. */
const local = `Sem baseUrl no código, os SDKs usam ${platformUrl}. Para testar com este, indique-o.`;

/** O backend que os SDKs usam. Pode ser outro, desde que conheça o projecto. */
export function BaseUrlField({ project, onProjectChange }: BaseUrlFieldProps) {
  const { busy, failure, run } = useAction();
  const [editing, setEditing] = useState(false);
  const custom = project.baseUrl ?? null;

  function save(baseUrl: string) {
    void run(async () => {
      const path = `/client/projects/${project.id}/base-url`;
      onProjectChange(await api<Project>(path, "PUT", { baseUrl }));
      setEditing(false);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {editing ? (
        <BaseUrlForm
          initial={custom ?? backendUrl}
          busy={busy}
          onSave={save}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <CopyField
          label="baseUrl"
          value={custom ?? backendUrl}
          hint={custom || backendUrl === platformUrl ? optional : local}
          actions={
            <>
              {custom && (
                <IconButton
                  icon="restore"
                  label="Voltar ao backend da plataforma"
                  disabled={busy}
                  onClick={() => save("")}
                />
              )}
              <IconButton icon="edit" label="Editar baseUrl" onClick={() => setEditing(true)} />
            </>
          }
        />
      )}
      {failure && <Notice>{failure}</Notice>}
    </div>
  );
}
