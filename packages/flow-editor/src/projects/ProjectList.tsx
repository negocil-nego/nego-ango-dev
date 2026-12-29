"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import {
  Badge,
  Button,
  Loading,
  Notice,
  PageHeader,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { Empty } from "./Empty";
import { NewProjectDialog } from "./NewProjectDialog";

export function ProjectList({ basePath }: { basePath: string }) {
  const { data: projects, error } = useApi<ProjectSummary[]>("/client/projects");
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Projectos"
        description="Cada projecto tem um fluxo de serviços e as credenciais para o mostrar na sua aplicação."
        actions={
          projects &&
          projects.length > 0 && (
            <Button variant="primary" onClick={() => setCreating(true)}>
              Novo projecto
            </Button>
          )
        }
      />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!projects && !error && <Loading />}
      {projects?.length === 0 && <Empty onCreate={() => setCreating(true)} />}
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
