"use client";

import { Handle, Position } from "@xyflow/react";
import type { NodeProps } from "@xyflow/react";
import { createContext, useContext } from "react";
import type { Service } from "@nego-ango/web-core";
import type { GroupFlowNode } from "../graph";
import { StartNode } from "../nodes";
import { LogoTile } from "../palette/LogoTile";

/** Os serviços do catálogo. Vão por contexto, porque é o React Flow que cria os nós. */
export const ConnectContext = createContext<Map<string, Service>>(new Map());

/** Um grupo do quadro, só para ver e ligar. */
function ConnectedGroup({ data }: NodeProps<GroupFlowNode>) {
  const services = useContext(ConnectContext);
  return (
    <div className="w-56 rounded-2xl border border-line bg-surface p-3 shadow-sm">
      <Handle type="target" position={Position.Left} className="!size-3 !bg-accent" />
      <p className="truncate text-xs font-semibold text-muted">{data.name || "Grupo sem nome"}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {data.services.map(({ id, serviceId }) => {
          const service = services.get(serviceId);
          return (
            <li key={id} className="flex items-center gap-2 text-sm">
              <LogoTile logo={service?.logo ?? null} />
              <span className="min-w-0 truncate">{service?.name ?? "Serviço indisponível"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const nodeTypes = { start: StartNode, serviceGroup: ConnectedGroup };
