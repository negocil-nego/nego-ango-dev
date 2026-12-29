"use client";

import type { Project } from "@nego-ango/web-core";
import { Badge, Button } from "@nego-ango/web-core";

interface ToolbarProps {
  project: Project;
  dirty: boolean;
  busy: boolean;
  onPreview: () => void;
  onSave: () => void;
  onPublish: () => void;
}

/** Nome do projecto, estado da publicação e botões do editor. */
export function Toolbar({ project, dirty, busy, onPreview, onSave, onPublish }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line bg-surface px-4 py-2">
      <h1 className="min-w-0 truncate font-semibold">{project.name}</h1>
      <PublishState project={project} dirty={dirty} />
      <div className="ml-auto flex flex-wrap gap-2">
        <Button small onClick={onPreview}>
          Pré-visualizar
        </Button>
        <Button small disabled={busy || !dirty} onClick={onSave}>
          Guardar
        </Button>
        <Button
          small
          variant="primary"
          disabled={busy || (!dirty && !project.unpublishedChanges)}
          onClick={onPublish}
        >
          Publicar
        </Button>
      </div>
    </div>
  );
}

function PublishState({ project, dirty }: { project: Project; dirty: boolean }) {
  if (dirty) return <Badge tone="warn">Por guardar</Badge>;
  if (project.publishedVersion === null) return <Badge>Nunca publicado</Badge>;
  if (project.unpublishedChanges) return <Badge tone="warn">Alterações por publicar</Badge>;
  return <Badge tone="good">Versão {project.publishedVersion} publicada</Badge>;
}
