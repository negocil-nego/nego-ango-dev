"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import { useApi } from "@nego-ango/web-core";
import { Empty } from "./Empty";
import { NewProjectDialog } from "./NewProjectDialog";

interface ProjectGateProps {
  basePath: string;
  /** Barra do ecrã de criação, para a pessoa poder sair da conta. */
  bar: ReactNode;
  children: ReactNode;
}

/** Sem projectos não se usa a aplicação: qualquer página dá lugar ao ecrã que cria o primeiro. */
export function ProjectGate({ basePath, bar, children }: ProjectGateProps) {
  const { data: projects } = useApi<ProjectSummary[]>("/client/projects");
  const [creating, setCreating] = useState(false);
  if (projects?.length !== 0) return children;

  return (
    <>
      {bar}
      <main className="flex flex-1 items-center">
        <Empty onCreate={() => setCreating(true)} />
        {creating && <NewProjectDialog basePath={basePath} onClose={() => setCreating(false)} />}
      </main>
    </>
  );
}
