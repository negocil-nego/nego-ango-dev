import type { FlowGraph, Service } from "@nego-ango/web-core";

/** Os grupos ligados ao início, pela ordem do quadro e na forma que o SDK recebe. */
export function previewGroups(graph: FlowGraph, services: Map<string, Service>) {
  return graph.groups
    .filter(({ connected }) => connected)
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((group) => ({
      id: group.id,
      name: group.name,
      services: group.services.map((node) => ({
        id: node.serviceId,
        name: services.get(node.serviceId)?.name ?? "Serviço indisponível",
        logo: services.get(node.serviceId)?.logo,
        forms: node.forms,
      })),
    }));
}
