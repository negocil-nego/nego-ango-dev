"use client";

import { FlowView } from "@nego-ango/react";
import type { FlowGraph, Project, Service } from "@nego-ango/web-core";
import { Button, Dialog } from "@nego-ango/web-core";
import { previewGroups } from "./preview-groups";

interface PreviewDialogProps {
  project: Project;
  graph: FlowGraph;
  services: Map<string, Service>;
  onClose: () => void;
}

/** Usa o componente do SDK, por isso mostra as mesmas telas que o cliente final vai ver. */
export function PreviewDialog({ project, graph, services, onClose }: PreviewDialogProps) {
  const groups = previewGroups(graph, services);
  return (
    <Dialog title="Como aparece na aplicação" onClose={onClose}>
      <FlowView
        project={{ id: project.id, name: project.name, groups }}
        baseUrl={process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080"}
        onSubmit={async () => ({ submissionId: "pre-visualizacao" })}
      />
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose}>Fechar</Button>
      </div>
    </Dialog>
  );
}
