"use client";

import { useState } from "react";
import type { FlowData } from "../FlowLoader";
import { PreviewDialog } from "../editor/PreviewDialog";
import { ResultToast } from "../editor/ResultToast";
import { useDraft } from "../editor/useDraft";
import { ConnectBoard } from "./ConnectBoard";
import { ConnectContext } from "./nodes";
import { FloatingActions } from "./FloatingActions";
import { ServicesPanel } from "./ServicesPanel";
import { useConnections } from "./useConnections";

/** Junta o quadro e o que flutua sobre ele. */
export function Connector({ project, catalog, onProjectChange }: FlowData) {
  const connections = useConnections(project.draft, catalog);
  const { graph, services, connected, toggle } = connections;
  const draft = useDraft(project, graph, onProjectChange);
  const [preview, setPreview] = useState(false);

  return (
    <ConnectContext value={services}>
      <ConnectBoard connections={connections} />
      <ServicesPanel catalog={catalog} connected={connected} onToggle={toggle} />
      <FloatingActions
        project={project}
        dirty={draft.dirty}
        busy={draft.busy}
        onPreview={() => setPreview(true)}
        onSave={() => void draft.save()}
        onPublish={() => void draft.publish()}
      />
      <ResultToast result={draft.result} />
      {preview && (
        <PreviewDialog
          project={project}
          graph={graph}
          services={services}
          onClose={() => setPreview(false)}
        />
      )}
    </ConnectContext>
  );
}
