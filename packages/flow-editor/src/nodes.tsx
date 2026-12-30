"use client";

import { Handle, Position } from "@xyflow/react";
import type { NodeProps } from "@xyflow/react";
import { createContext, useContext } from "react";
import type { Service } from "@nego-ango/web-core";
import type { GroupFlowNode } from "./graph";
import { acceptDrag, readDragItem } from "./palette/drag";
import { LogoTile } from "./palette/LogoTile";
import type { DragItem } from "./palette/drag";

/** O que os nós precisam do editor. Vai por contexto, porque é o React Flow que os cria. */
export interface EditorContextValue {
  services: Map<string, Service>;
  selectedService: string | null;
  selectService: (groupId: string, nodeId: string) => void;
  dropOnGroup: (groupId: string, item: DragItem) => void;
}

export const EditorContext = createContext<EditorContextValue | null>(null);

function useEditor(): EditorContextValue {
  const value = useContext(EditorContext);
  if (!value) throw new Error("Falta o EditorContext.");
  return value;
}

export function StartNode() {
  return (
    <div className="rounded-full border-2 border-signal bg-surface px-5 py-2.5 text-sm font-semibold">
      Início
      <Handle type="source" position={Position.Right} className="!size-3 !bg-signal" />
    </div>
  );
}

function GroupNodeView({ id, data, selected }: NodeProps<GroupFlowNode>) {
  const { services, selectedService, selectService, dropOnGroup } = useEditor();
  return (
    <div
      onDragOver={acceptDrag}
      onDrop={(event) => {
        const item = readDragItem(event);
        // Um grupo largado sobre outro segue para o quadro, que cria um grupo novo.
        if (item?.kind !== "service") return;
        event.preventDefault();
        event.stopPropagation();
        dropOnGroup(id, item);
      }}
      className={`w-60 rounded-lg border-2 bg-surface ${selected ? "border-accent" : "border-line"}`}
    >
      <Handle type="target" position={Position.Left} className="!size-3 !bg-accent" />
      <p className="truncate border-b border-line px-3 py-2 text-sm font-semibold">
        {data.name || "Grupo sem nome"}
      </p>
      <ul className="flex flex-col gap-1.5 p-2">
        {data.services.map((node) => {
          const service = services.get(node.serviceId);
          return (
            <li key={node.id}>
              <button
                type="button"
                aria-pressed={selectedService === node.id}
                onClick={(event) => {
                  // Senão o clique chega ao nó, que mostra o grupo em vez do serviço.
                  event.stopPropagation();
                  selectService(id, node.id);
                }}
                className="nodrag flex w-full items-center gap-2 rounded-md border border-transparent bg-paper px-2 py-1.5 text-left text-sm hover:border-line aria-pressed:border-accent"
              >
                <LogoTile logo={service?.logo ?? null} />
                <span className="min-w-0 flex-1 truncate">
                  {service?.name ?? "Serviço indisponível"}
                </span>
                <span className="text-xs text-muted" title="Formulários">
                  {node.forms.length}
                </span>
              </button>
            </li>
          );
        })}
        <li className="rounded-md border border-dashed border-line px-2 py-2 text-center text-xs text-muted">
          Largue serviços aqui
        </li>
      </ul>
    </div>
  );
}

export const nodeTypes = { start: StartNode, serviceGroup: GroupNodeView };
