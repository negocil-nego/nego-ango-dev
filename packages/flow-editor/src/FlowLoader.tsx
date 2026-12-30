"use client";

import { ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./editor.css";
import type { ReactNode } from "react";
import type { Catalog, Project } from "@nego-ango/web-core";
import { Loading, Notice, errorMessage, useApi } from "@nego-ango/web-core";

export interface FlowData {
  project: Project;
  catalog: Catalog;
  onProjectChange: (project: Project) => void;
}

interface FlowLoaderProps {
  projectId: string;
  children: (data: FlowData) => ReactNode;
}

/** Lê o projecto e o catálogo, comum ao editor do admin e ao quadro do cliente. */
export function FlowLoader({ projectId, children }: FlowLoaderProps) {
  const project = useApi<Project>(`/client/projects/${projectId}`);
  const catalog = useApi<Catalog>("/client/catalog");
  const error = project.error ?? catalog.error;

  if (error) {
    return (
      <div className="p-6 pt-20">
        <Notice>{errorMessage(error)}</Notice>
      </div>
    );
  }
  if (!project.data || !catalog.data) return <Loading />;

  return (
    <ReactFlowProvider key={project.data.id}>
      {children({
        project: project.data,
        catalog: catalog.data,
        onProjectChange: (next) => void project.mutate(next, { revalidate: false }),
      })}
    </ReactFlowProvider>
  );
}
