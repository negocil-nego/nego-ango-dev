"use client";

import { useState } from "react";
import type { Catalog, Project } from "@nego-ango/web-core";
import { Inspector } from "../inspector/Inspector";
import { EditorContext } from "../nodes";
import { Palette } from "../palette/Palette";
import { Board } from "./Board";
import { PreviewDialog } from "./PreviewDialog";
import { ResultToast } from "./ResultToast";
import { Toolbar } from "./Toolbar";
import { useBoard } from "./useBoard";
import { useDraft } from "./useDraft";
import { useKeepVisible } from "./useKeepVisible";

interface EditorProps {
  project: Project;
  catalog: Catalog;
  onProjectChange: (project: Project) => void;
}

/** Junta as partes do editor: barra, paleta, quadro e detalhes. */
export function Editor({ project, catalog, onProjectChange }: EditorProps) {
  const board = useBoard(project.draft, catalog);
  const draft = useDraft(project, board.graph, onProjectChange);
  const [preview, setPreview] = useState(false);
  const { group } = board;
  useKeepVisible(group?.id);

  return (
    <EditorContext value={board.context}>
      <Toolbar
        project={project}
        dirty={draft.dirty}
        busy={draft.busy}
        onPreview={() => setPreview(true)}
        onSave={() => void draft.save()}
        onPublish={() => void draft.publish()}
      />
      <ResultToast result={draft.result} />
      <div
        className={`grid flex-1 grid-cols-1 lg:min-h-0 lg:basis-0 lg:grid-rows-[minmax(0,1fr)] ${group ? "lg:grid-cols-[15rem_1fr_20rem]" : "lg:grid-cols-[15rem_1fr]"}`}
      >
        <div className="max-h-72 overflow-y-auto border-b border-line lg:max-h-none lg:border-r lg:border-b-0">
          <Palette catalog={catalog} onAdd={board.addFromClick} />
        </div>
        <Board
          flow={board}
          onDropItem={board.addGroup}
          onClearSelection={() => board.setSelectedService(null)}
        />
        {group && (
          <aside
            aria-label="Detalhes"
            className="overflow-y-auto border-t border-line bg-surface lg:border-t-0 lg:border-l"
          >
            <Inspector
              key={group.id}
              group={group}
              serviceNode={board.serviceNode}
              services={board.services}
              catalog={catalog}
              onChangeGroup={(data) => board.updateGroup(group.id, () => data)}
              onRemoveGroup={() => board.removeGroup(group.id)}
              onSelectService={board.setSelectedService}
            />
          </aside>
        )}
      </div>
      {preview && (
        <PreviewDialog
          project={project}
          graph={board.graph}
          services={board.services}
          onClose={() => setPreview(false)}
        />
      )}
    </EditorContext>
  );
}
