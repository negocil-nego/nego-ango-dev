"use client";

import { useState } from "react";
import type { FlowData } from "../FlowLoader";
import { PreviewDialog } from "../editor/PreviewDialog";
import { ResultToast } from "../editor/ResultToast";
import { useDraft } from "../editor/useDraft";
import { ContractDialog } from "../publisher/ContractDialog";
import { ProjectReviewNote } from "../publisher/ProjectReviewNote";
import { isTesting, useContracts } from "../publisher/useContracts";
import { usePublishGate } from "../publisher/usePublishGate";
import { SdkButton } from "../sdk/SdkButton";
import { ConnectBoard } from "./ConnectBoard";
import { ConnectContext } from "./context";
import { FloatingActions } from "./FloatingActions";
import { ServicesPanel } from "./ServicesPanel";
import { useConnections } from "./useConnections";

/** Junta o quadro e o que flutua sobre ele. */
export function Connector({ project, catalog, onProjectChange }: FlowData) {
  const connections = useConnections(project.draft, catalog);
  const { graph, services, connected, toggle, remove } = connections;
  const draft = useDraft(project, graph, onProjectChange);
  const contracts = useContracts(catalog);
  const gate = usePublishGate(() => void draft.publish());
  const [preview, setPreview] = useState(false);
  const [contractId, setContractId] = useState<string | null>(null);
  const contractService = contractId ? services.get(contractId) : undefined;

  return (
    <ConnectContext value={{ services, contracts, onContract: setContractId, onRemove: remove }}>
      <ConnectBoard connections={connections} />
      <ServicesPanel catalog={catalog} connected={connected} onToggle={toggle} />
      <FloatingActions
        project={project}
        dirty={draft.dirty}
        busy={draft.busy}
        onPreview={() => setPreview(true)}
        onSave={() => void draft.save()}
        onPublish={gate.requestPublish}
      >
        <SdkButton project={project} onProjectChange={onProjectChange} />
      </FloatingActions>
      <ProjectReviewNote project={project} />
      <ResultToast result={draft.result} />
      {gate.dialog}
      {contractService && (
        <ContractDialog
          service={contractService}
          contract={contracts.find(contractService.id)}
          onSent={contracts.refresh}
          onClose={() => setContractId(null)}
        />
      )}
      {preview && (
        <PreviewDialog
          project={project}
          graph={graph}
          services={services}
          testing={(serviceId) => isTesting(contracts.state(serviceId))}
          onClose={() => setPreview(false)}
        />
      )}
    </ConnectContext>
  );
}
