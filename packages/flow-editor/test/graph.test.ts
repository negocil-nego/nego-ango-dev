import type { FlowGraph } from "@nego-ango/web-core";
import { describe, expect, it } from "vitest";
import { START_ID, fromGraph, newGroupNode, nextPosition, toGraph } from "../src/graph";

const graph: FlowGraph = {
  groups: [
    {
      id: "g1",
      name: "Serviços públicos",
      connected: true,
      x: 260,
      y: 0,
      services: [{ id: "n1", serviceId: "ende", forms: [] }],
    },
    { id: "g2", name: "TV", connected: false, x: 260, y: 200, services: [] },
  ],
};

describe("graph", () => {
  it("não perde nada ao abrir e gravar", () => {
    const { nodes, edges } = fromGraph(graph);
    expect(toGraph(nodes, edges)).toEqual(graph);
  });

  it("desenha uma ligação só para os grupos ligados", () => {
    expect(fromGraph(graph).edges.map(({ target }) => target)).toEqual(["g1"]);
  });

  it("grava posições relativas ao início", () => {
    const { nodes, edges } = fromGraph(graph);
    const moved = nodes.map((node) => ({
      ...node,
      position: { x: node.position.x + 50.4, y: node.position.y - 30 },
    }));
    expect(toGraph(moved, edges)).toEqual(graph);
    expect(moved[0]!.id).toBe(START_ID);
  });

  it("coloca um grupo novo abaixo do último", () => {
    const { nodes } = fromGraph(graph);
    expect(nextPosition(nodes).y).toBeGreaterThan(200);
    expect(newGroupNode("X", nextPosition(nodes)).data.services).toEqual([]);
  });
});
