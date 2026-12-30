"use client";

import { Handle, Position } from "@xyflow/react";
import type { NodeProps } from "@xyflow/react";
import type { GroupFlowNode } from "../graph";
import { StartNode } from "../nodes";
import { GroupService } from "./GroupService";

/** Um grupo do quadro, com os serviços que tem ligados. */
function ConnectedGroup({ data }: NodeProps<GroupFlowNode>) {
  return (
    <div className="w-88 rounded-2xl border border-line bg-surface p-4 shadow-md">
      <Handle type="target" position={Position.Left} className="!size-3 !bg-accent" />
      <p className="truncate text-sm font-semibold text-muted">{data.name || "Grupo sem nome"}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {data.services.map(({ id, serviceId }) => (
          <GroupService key={id} serviceId={serviceId} />
        ))}
      </ul>
    </div>
  );
}

export const nodeTypes = { start: StartNode, serviceGroup: ConnectedGroup };
