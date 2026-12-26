"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import type { Project } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  CopyField,
  Loading,
  Notice,
  PageHeader,
  Panel,
  TextField,
  api,
  errorMessage,
  fieldErrorsOf,
  useApi,
} from "@nego-ango/web-core";
import { useProjectId } from "./ProjectNav";

export function ProjectSettings({ basePath }: { basePath: string }) {
  const router = useRouter();
  const path = `/client/projects/${useProjectId()}`;
  const { data: project, error, mutate } = useApi<Project>(path);
  const [failure, setFailure] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);

  async function run(action: () => Promise<void>) {
    setFailure(null);
    setSaved(false);
    try {
      await action();
    } catch (reason) {
      setFailure(reason);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const next = await api<Project>(path, "PUT", {
        name: data.get("name"),
        description: data.get("description") || null,
        webhookUrl: data.get("webhookUrl") || null,
      });
      await mutate(next, { revalidate: false });
      setSaved(true);
    });
  }

  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (!project) return <Loading />;
  const errors = fieldErrorsOf(failure);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Definições" />
      <Panel>
        <form onSubmit={save} className="flex flex-col gap-4">
          <TextField
            label="Nome"
            name="name"
            required
            maxLength={120}
            defaultValue={project.name}
            error={errors.name}
          />
          <TextField
            label="Descrição"
            name="description"
            maxLength={500}
            defaultValue={project.description ?? ""}
            error={errors.description}
          />
          <TextField
            label="Endereço do webhook"
            name="webhookUrl"
            type="url"
            maxLength={500}
            placeholder="https://"
            hint="O seu sistema recebe aqui cada formulário submetido."
            defaultValue={project.webhookUrl ?? ""}
            error={errors.webhookUrl}
          />
          {failure !== null && <Notice>{errorMessage(failure)}</Notice>}
          {saved && <Notice tone="good">Alterações guardadas.</Notice>}
          <Button type="submit" variant="primary" className="self-start">
            Guardar
          </Button>
        </form>
      </Panel>
      <Panel className="flex flex-col gap-4">
        <CopyField label="Segredo do webhook" value={project.webhookSecret} />
        <p className="text-sm text-muted">
          Use-o no seu servidor para confirmar que o pedido veio da plataforma. Ao renovar, o
          segredo antigo deixa logo de servir.
        </p>
        <div>
          <ConfirmButton
            confirmLabel="Renovar mesmo?"
            onConfirm={() =>
              void run(async () => {
                const next = await api<Project>(`${path}/webhook-secret`, "POST");
                await mutate(next, { revalidate: false });
              })
            }
          >
            Renovar segredo
          </ConfirmButton>
        </div>
      </Panel>
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm">
          Eliminar o projecto pára logo as aplicações que o usam. Não pode ser desfeito.
        </p>
        <ConfirmButton
          confirmLabel="Eliminar mesmo?"
          onConfirm={() =>
            void run(async () => {
              await api(path, "DELETE");
              router.replace(basePath);
            })
          }
        >
          Eliminar projecto
        </ConfirmButton>
      </Panel>
    </div>
  );
}
