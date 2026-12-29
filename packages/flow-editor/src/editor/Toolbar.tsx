"use client";

import type { Project } from "@nego-ango/web-core";
import { Button } from "@nego-ango/web-core";
import { EditorBar } from "./EditorBar";
import { publishState } from "./publish-state";

export interface ToolbarProps {
  project: Project;
  dirty: boolean;
  busy: boolean;
  onPreview: () => void;
  onSave: () => void;
  onPublish: () => void;
}

/** Estado da publicação e botões do editor. O Guardar só aparece quando há o que guardar. */
export function Toolbar(props: ToolbarProps) {
  const { project, dirty, busy, onPreview, onSave, onPublish } = props;
  return (
    <EditorBar title={project.name}>
      <span className="hidden text-xs text-muted sm:inline">{publishState(project, dirty)}</span>
      <Button small variant="ghost" onClick={onPreview}>
        Pré-visualizar
      </Button>
      {dirty && (
        <Button small disabled={busy} onClick={onSave}>
          Guardar
        </Button>
      )}
      <Button
        small
        variant="primary"
        disabled={busy || (!dirty && !project.unpublishedChanges)}
        onClick={onPublish}
      >
        Publicar
      </Button>
    </EditorBar>
  );
}
