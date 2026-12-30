"use client";

import type { ReactNode } from "react";
import { floatingClass } from "@nego-ango/web-core";
import type { ToolbarProps } from "../editor/Toolbar";
import { publishState } from "../editor/publish-state";

/** Ver, guardar e publicar. O `children` entra antes destes botões. No telemóvel descem para o fundo, por falta de espaço no topo. */
export function FloatingActions(props: ToolbarProps & { children: ReactNode }) {
  const { project, dirty, busy, onPreview, onSave, onPublish, children } = props;
  return (
    <div className="absolute bottom-16 right-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center justify-end gap-2 sm:bottom-auto sm:max-w-none sm:right-16 sm:top-4">
      <span className="mr-1 hidden text-xs text-muted lg:inline">
        {publishState(project, dirty)}
      </span>
      {children}
      <button type="button" className={floatingClass} onClick={onPreview}>
        Pré-visualizar
      </button>
      {dirty && (
        <button type="button" className={floatingClass} disabled={busy} onClick={onSave}>
          Guardar
        </button>
      )}
      <button
        type="button"
        className="inline-flex h-9 items-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink shadow-sm transition hover:opacity-90 disabled:opacity-50"
        disabled={busy || (!dirty && !project.unpublishedChanges)}
        onClick={onPublish}
      >
        Publicar
      </button>
    </div>
  );
}
