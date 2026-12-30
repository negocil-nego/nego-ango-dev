"use client";

import { Background, Controls, ReactFlow, useReactFlow } from "@xyflow/react";
import type { DragEvent } from "react";
import { nodeTypes } from "../nodes";
import { acceptDrag, readDragItem } from "../palette/drag";
import type { DragItem } from "../palette/drag";
import { fitOptions } from "./useBoard";
import type { useGraph } from "./useGraph";

interface BoardProps {
  flow: Pick<
    ReturnType<typeof useGraph>,
    "nodes" | "edges" | "onNodesChange" | "onEdgesChange" | "connect"
  >;
  onDropItem: (item: DragItem, position: { x: number; y: number }) => void;
  onClearSelection: () => void;
}

/** O quadro onde se largam e ligam os grupos. */
export function Board({ flow, onDropItem, onClearSelection }: BoardProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, connect } = flow;
  const { screenToFlowPosition } = useReactFlow();

  return (
    <div
      className="relative h-[60dvh] lg:h-auto"
      onDragOver={acceptDrag}
      onDrop={(event: DragEvent) => {
        const item = readDragItem(event);
        if (!item) return;
        event.preventDefault();
        onDropItem(item, screenToFlowPosition({ x: event.clientX, y: event.clientY }));
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={({ source, target }) => connect(source, target)}
        onNodeClick={onClearSelection}
        onPaneClick={onClearSelection}
        fitView
        fitViewOptions={fitOptions}
        deleteKeyCode={["Backspace", "Delete"]}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
      {nodes.length === 1 && (
        <p className="pointer-events-none absolute inset-x-0 bottom-10 text-center text-sm text-muted">
          Arraste um serviço para aqui, ou clique nele, para começar.
        </p>
      )}
    </div>
  );
}
