"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import type { Project, ProjectSummary } from "@nego-ango/web-core";
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  TextField,
  api,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";

export function ProjectList({ basePath }: { basePath: string }) {
  const { data: projects, error } = useApi<ProjectSummary[]>("/client/projects");
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Projectos"
        description="Cada projecto tem um fluxo de serviços e as credenciais para o mostrar na sua aplicação."
        actions={
          <Button variant="primary" onClick={() => setCreating(true)}>
            Novo projecto
          </Button>
        }
      />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!projects && !error && <Loading />}
      {projects?.length === 0 && (
        <EmptyState title="Ainda não tem projectos">
          Crie o primeiro para desenhar um fluxo de serviços.
        </EmptyState>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {projects?.map((project) => (
          <li key={project.id}>
            <Link
              href={`${basePath}/${project.id}`}
              className="flex h-full flex-col gap-2 rounded-lg border border-line bg-surface p-5 hover:border-accent"
            >
              <span className="font-semibold">{project.name}</span>
              {project.description && (
                <span className="text-sm text-muted">{project.description}</span>
              )}
              <span className="mt-auto flex items-center gap-2 pt-2 text-xs text-muted">
                {project.publishedAt ? (
                  <>
                    <Badge tone="good">Versão {project.publishedVersion}</Badge>
                    {formatDate(project.publishedAt)}
                  </>
                ) : (
                  <Badge>Nunca publicado</Badge>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {creating && <NewProjectDialog basePath={basePath} onClose={() => setCreating(false)} />}
    </>
  );
}

function NewProjectDialog({ basePath, onClose }: { basePath: string; onClose: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const project = await api<Project>("/client/projects", "POST", {
        name: data.get("name"),
        description: data.get("description") || null,
      });
      // O Next.js guarda esta página ao navegar, por isso a janela tem de ser fechada.
      onClose();
      router.push(`${basePath}/${project.id}`);
    } catch (reason) {
      setError(errorMessage(reason));
      setSaving(false);
    }
  }

  return (
    <Dialog title="Novo projecto" onClose={onClose}>
      <form onSubmit={create} className="flex flex-col gap-4">
        <TextField label="Nome" name="name" required maxLength={120} autoFocus />
        <TextField label="Descrição" name="description" maxLength={500} hint="Opcional." />
        {error && <Notice>{error}</Notice>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            Criar projecto
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
