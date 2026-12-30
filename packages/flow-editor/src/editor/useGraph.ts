"use client";

import { useEdgesState, useNodesState } from "@xyflow/react";
import type { Edge } from "@xyflow/react";
import { useCallback, useMemo, useState } from "react";
import type { FlowGraph } from "@nego-ango/web-core";
import { START_ID, fromGraph, isGroup, startEdge, toGraph } from "../graph";
import type { EditorNode, GroupData, GroupFlowNode } from "../graph";

/** Os nós e as ligações do quadro, e as operações que os alteram. */
export function useGraph(draft: FlowGraph) {
  const [initial] = useState(() => fromGraph(draft));
  const [nodes, setNodes, onNodesChange] = useNodesState<EditorNode>(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initial.edges);
  const graph = useMemo(() => toGraph(nodes, edges), [nodes, edges]);

  const updateGroup = useCallback(
    (groupId: string, change: (data: GroupData) => GroupData) =>
      setNodes((current) =>
        current.map((node) =>
          node.id === groupId && isGroup(node) ? { ...node, data: change(node.data) } : node,
        ),
      ),
    [setNodes],
  );

  const selectGroup = useCallback(
    (groupId: string) =>
      setNodes((current) => current.map((node) => ({ ...node, selected: node.id === groupId }))),
    [setNodes],
  );

  /** Junta um grupo já seleccionado e ligado ao início. */
  function insertGroup(group: GroupFlowNode) {
    setNodes((current) => [
      ...current.map((node) => ({ ...node, selected: false })),
      { ...group, selected: true },
    ]);
    setEdges((current) => [...current, startEdge(group.id)]);
  }

  function removeGroup(groupId: string) {
    setNodes((current) => current.filter(({ id }) => id !== groupId));
    setEdges((current) => current.filter(({ target }) => target !== groupId));
  }

  /** Só se liga a partir do início, e uma vez a cada grupo. */
  function connect(source: string, target: string) {
    if (source !== START_ID) return;
    setEdges((current) =>
      current.some((edge) => edge.target === target) ? current : [...current, startEdge(target)],
    );
  }

  return {
    nodes,
    edges,
    graph,
    onNodesChange,
    onEdgesChange,
    updateGroup,
    selectGroup,
    insertGroup,
    removeGroup,
    connect,
  };
}
