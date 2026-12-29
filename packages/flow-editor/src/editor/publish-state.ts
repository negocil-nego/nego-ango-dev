import type { Project } from "@nego-ango/web-core";

export function publishState(project: Project, dirty: boolean): string {
  if (dirty) return "Por guardar";
  if (project.publishedVersion === null) return "Nunca publicado";
  if (project.unpublishedChanges) return "Alterações por publicar";
  return `Versão ${project.publishedVersion} publicada`;
}
