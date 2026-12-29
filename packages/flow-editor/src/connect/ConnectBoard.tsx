"use client";

import { Background, ReactFlow, useReactFlow } from "@xyflow/react";
import type { DragEvent } from "react";
import { acceptDrag, readDragItem } from "../palette/drag";
import { ZoomControls } from "./ZoomControls";
import { nodeTypes } from "./nodes";
import { boardFit } from "./useConnections";
import type { useConnections } from "./useConnections";

/** O quadro, de um lado ao outro do ecrã. Os grupos movem-se, mas não se apagam. */
export function ConnectBoard({ connections }: { connections: ReturnType<typeof useConnections> }) {
  const { nodes, edges, onNodesChange, onEdgesChange, connect, drop } = connections;
  const { screenToFlowPosition } = useReactFlow();

  return (
    <div
      className="absolute inset-0"
      onDragOver={acceptDrag}
      onDrop={(event: DragEvent) => {
        const item = readDragItem(event);
        if (item?.kind !== "service") return;
        event.preventDefault();
        drop(item.serviceId, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={({ source, target }) => connect(source, target)}
        // Com o teclado só se desfaz uma ligação escolhida. Os grupos nunca se apagam.
        onBeforeDelete={async (selected) => ({ nodes: [], edges: selected.edges.filter((edge) => edge.selected) })}
        deleteKeyCode={["Backspace", "Delete"]}
        minZoom={0.25}
        fitView
        fitViewOptions={boardFit()}
        attributionPosition="bottom-left"
      >
        <Background gap={24} />
      </ReactFlow>
      <ZoomControls />
    </div>
  );
}
