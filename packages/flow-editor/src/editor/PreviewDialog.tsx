"use client";

import type { FlowGraph, Project, Service } from "@nego-ango/web-core";
import { previewGroups } from "./preview-groups";
import { SdkPreview } from "./SdkPreview";

interface PreviewDialogProps {
  project: Project;
  graph: FlowGraph;
  services: Map<string, Service>;
  /** Que serviços aparecem em modo de teste. */
  testing?: (serviceId: string) => boolean;
  onClose: () => void;
}

/** O fluxo desenhado no quadro, visto no SDK. */
export function PreviewDialog({ project, graph, services, testing, onClose }: PreviewDialogProps) {
  const groups = previewGroups(graph, services, testing);
  return <SdkPreview project={{ id: project.id, name: project.name, groups }} onClose={onClose} />;
}
