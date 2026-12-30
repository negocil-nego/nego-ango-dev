"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import type { Project } from "@nego-ango/web-core";
import {
  ConfirmButton,
  Loading,
  Notice,
  PageHeader,
  Panel,
  api,
  errorMessage,
  forget,
  useApi,
} from "@nego-ango/web-core";
import { useProjectId } from "./ProjectNav";
import { ProjectForm } from "./ProjectForm";
import { WebhookSecret } from "./WebhookSecret";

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

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Definições" />
      <ProjectForm project={project} failure={failure} saved={saved} onSubmit={save} />
      <WebhookSecret
        secret={project.webhookSecret}
        onRotate={() =>
          void run(async () => {
            const next = await api<Project>(`${path}/webhook-secret`, "POST");
            await mutate(next, { revalidate: false });
          })
        }
      />
      <Panel className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm">
          Eliminar o projecto pára logo as aplicações que o usam. Não pode ser desfeito.
        </p>
        <ConfirmButton
          confirmLabel="Eliminar mesmo?"
          onConfirm={() =>
            void run(async () => {
              await api(path, "DELETE");
              void forget("/client/projects");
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
