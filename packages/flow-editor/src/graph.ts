import type { Edge, Node } from "@xyflow/react";
import type { FlowGraph, FormDefinition, ServiceNode } from "@nego-ango/web-core";

/** Traduz entre o que o backend guarda (FlowGraph) e o que o React Flow desenha. */

export const START_ID = "inicio";

export type GroupData = { name: string; services: ServiceNode[] };
/** Não se chama "group" porque o React Flow já tem um tipo com esse nome e estilos próprios. */
export type GroupFlowNode = Node<GroupData, "serviceGroup">;
export type StartFlowNode = Node<Record<string, never>, "start">;
export type EditorNode = GroupFlowNode | StartFlowNode;

export function isGroup(node: EditorNode): node is GroupFlowNode {
  return node.type === "serviceGroup";
}

export function startEdge(groupId: string): Edge {
  return { id: `${START_ID}-${groupId}`, source: START_ID, target: groupId, animated: true };
}

export function fromGraph(graph: FlowGraph): { nodes: EditorNode[]; edges: Edge[] } {
  return {
    nodes: [
      { id: START_ID, type: "start", position: { x: 0, y: 0 }, data: {}, deletable: false },
      ...graph.groups.map(
        (group): GroupFlowNode => ({
          id: group.id,
          type: "serviceGroup",
          position: { x: group.x, y: group.y },
          data: { name: group.name, services: group.services },
        }),
      ),
    ],
    edges: graph.groups.filter(({ connected }) => connected).map(({ id }) => startEdge(id)),
  };
}

/** As posições são relativas ao início, que fica sempre em (0, 0) no que é gravado. */
export function toGraph(nodes: EditorNode[], edges: Edge[]): FlowGraph {
  const start = nodes.find(({ id }) => id === START_ID)?.position ?? { x: 0, y: 0 };
  const connected = new Set(edges.map(({ target }) => target));
  return {
    groups: nodes.filter(isGroup).map(({ id, position, data }) => ({
      id,
      name: data.name.trim() || "Grupo sem nome",
      connected: connected.has(id),
      x: Math.round(position.x - start.x),
      y: Math.round(position.y - start.y),
      services: data.services,
    })),
  };
}

export function newServiceNode(serviceId: string, forms: FormDefinition[]): ServiceNode {
  return { id: crypto.randomUUID(), serviceId, forms };
}

export function newGroupNode(name: string, position: { x: number; y: number }): GroupFlowNode {
  return { id: crypto.randomUUID(), type: "serviceGroup", position, data: { name, services: [] } };
}

/** Abaixo do último grupo, para quem adiciona com um clique em vez de arrastar. */
export function nextPosition(nodes: EditorNode[]): { x: number; y: number } {
  const groups = nodes.filter(isGroup);
  const start = nodes.find(({ id }) => id === START_ID)?.position ?? { x: 0, y: 0 };
  if (groups.length === 0) return { x: start.x + 260, y: start.y };
  const lowest = groups.reduce((a, b) => (b.position.y > a.position.y ? b : a));
  const height = lowest.measured?.height ?? 120 + lowest.data.services.length * 48;
  return { x: lowest.position.x, y: lowest.position.y + height + 40 };
}
