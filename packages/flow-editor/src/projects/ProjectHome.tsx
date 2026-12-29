"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import { Loading, Notice, errorMessage, useApi } from "@nego-ango/web-core";
import { Empty } from "./Empty";
import { NewProjectDialog } from "./NewProjectDialog";
import { lastProject } from "./last-project";

/**
 * Primeira página depois de entrar. Abre o editor do último projecto usado neste browser ou,
 * na falta dele, do mais recente. Sem projectos, convida a criar o primeiro.
 */
export function ProjectHome({ basePath }: { basePath: string }) {
  const router = useRouter();
  const { data: projects, error } = useApi<ProjectSummary[]>("/client/projects");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!projects) return;
    // O último pode ter sido eliminado ou ser de outra conta. O backend devolve o mais recente primeiro.
    const last = lastProject();
    const project = projects.find(({ id }) => id === last) ?? projects[0];
    if (project) router.replace(`${basePath}/${project.id}`);
  }, [projects, basePath, router]);

  if (error) {
    return (
      <div className="p-6">
        <Notice>{errorMessage(error)}</Notice>
      </div>
    );
  }
  if (projects?.length !== 0) return <Loading />;

  return (
    <main className="flex flex-1 items-center">
      <Empty onCreate={() => setCreating(true)} />
      {creating && <NewProjectDialog basePath={basePath} onClose={() => setCreating(false)} />}
    </main>
  );
}
