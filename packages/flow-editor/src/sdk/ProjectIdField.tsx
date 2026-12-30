"use client";

import type { Project } from "@nego-ango/web-core";
import { api } from "@nego-ango/web-core";
import { ValueField } from "./ValueField";

interface ProjectIdFieldProps {
  project: Project;
  onProjectChange: (project: Project) => void;
}

/** O projectId dos SDKs. Trocá-lo não mexe no fluxo nem nas submissões. */
export function ProjectIdField({ project, onProjectChange }: ProjectIdFieldProps) {
  async function change(action: "rotate" | "disable" | "enable") {
    onProjectChange(await api<Project>(`/client/projects/${project.id}/sdk-id/${action}`, "POST"));
  }
  return (
    <ValueField
      label="projectId"
      value={project.sdkId}
      enabled={project.sdkIdEnabled}
      toggles="projectId"
      onRotate={() => change("rotate")}
      onToggle={() => change(project.sdkIdEnabled ? "disable" : "enable")}
    />
  );
}
