"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import { Loading, Notice, errorMessage, useApi } from "@nego-ango/web-core";
import { lastProject } from "./last-project";

/**
 * Primeira página depois de entrar. Abre o editor do último projecto usado neste browser ou,
 * na falta dele, do mais recente. Quem não tem projectos fica no ProjectGate.
 */
export function ProjectHome({ basePath }: { basePath: string }) {
  const router = useRouter();
  const { data: projects, error } = useApi<ProjectSummary[]>("/client/projects");

  useEffect(() => {
    if (!projects) return;
    // O último pode ter sido eliminado ou ser de outra conta. O backend devolve o mais recente primeiro.
    const last = lastProject();
    const project = projects.find(({ id }) => id === last) ?? projects[0];
    if (project) router.replace(`${basePath}/${project.id}`);
  }, [projects, basePath, router]);

  if (!error) return <Loading />;
  return (
    <div className="p-6">
      <Notice>{errorMessage(error)}</Notice>
    </div>
  );
}
