"use client";

import { ReactFlowProvider } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./editor.css";
import type { Catalog, Project } from "@nego-ango/web-core";
import { Loading, Notice, errorMessage, useApi } from "@nego-ango/web-core";
import { Editor } from "./editor/Editor";
import { useProjectId } from "./projects/ProjectNav";

/** Editor do fluxo de um projecto, usado pelo web-client e pelo web-admin. */
export function FlowEditor({ projectId }: { projectId: string }) {
  const project = useApi<Project>(`/client/projects/${projectId}`);
  const catalog = useApi<Catalog>("/client/catalog");
  const error = project.error ?? catalog.error;

  if (error) {
    return (
      <div className="p-6">
        <Notice>{errorMessage(error)}</Notice>
      </div>
    );
  }
  if (!project.data || !catalog.data) return <Loading />;

  return (
    <ReactFlowProvider>
      <Editor
        key={project.data.id}
        project={project.data}
        catalog={catalog.data}
        onProjectChange={(next) => void project.mutate(next, { revalidate: false })}
      />
    </ReactFlowProvider>
  );
}

/** O editor do projecto que está no endereço da página. */
export function CurrentFlowEditor() {
  return <FlowEditor projectId={useProjectId()} />;
}
