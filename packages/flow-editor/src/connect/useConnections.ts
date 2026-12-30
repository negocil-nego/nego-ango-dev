"use client";

import { useReactFlow } from "@xyflow/react";
import { useMemo } from "react";
import type { Catalog, FlowGraph, Service } from "@nego-ango/web-core";
import { START_ID, isGroup, newGroupNode, newServiceNode, nextPosition } from "../graph";
import { useGraph } from "../editor/useGraph";

type Position = { x: number; y: number };

/** Margens à volta do desenho, para não ficar por baixo do que flutua. */
export function boardFit() {
  const wide = window.innerWidth >= 640;
  return {
    maxZoom: 1,
    padding: wide
      ? ({ top: "88px", right: "48px", bottom: "72px", left: "320px" } as const)
      : ({ top: "120px", right: "24px", bottom: "128px", left: "24px" } as const),
  };
}

/** Liga e desliga serviços. Cada serviço vai sempre para o grupo que o admin lhe deu. */
export function useConnections(draft: FlowGraph, catalog: Catalog) {
  const flow = useGraph(draft);
  const { nodes, edges } = flow;
  const { fitView } = useReactFlow();
  const groups = nodes.filter(isGroup);

  const services = useMemo(
    () => new Map([...catalog.ownServices, ...catalog.services].map((item) => [item.id, item])),
    [catalog],
  );
  const linked = new Set(edges.map(({ target }) => target));
  const connected = new Set(
    groups
      .filter(({ id }) => linked.has(id))
      .flatMap(({ data }) => data.services.map(({ serviceId }) => serviceId)),
  );

  function connectService(service: Service, position?: Position) {
    const holder = groups.find(({ data }) =>
      data.services.some(({ serviceId }) => serviceId === service.id),
    );
    const group = holder ?? groups.find(({ data }) => data.name === service.groupName);
    if (!group) {
      const created = newGroupNode(service.groupName, position ?? nextPosition(nodes));
      created.data.services = [newServiceNode(service.id, service.forms)];
      flow.insertGroup(created);
      if (!position) void fitView(boardFit());
      return;
    }
    if (!holder) {
      const added = newServiceNode(service.id, service.forms);
      flow.updateGroup(group.id, (data) => ({ ...data, services: [...data.services, added] }));
    }
    flow.connect(START_ID, group.id);
  }

  function disconnectService(service: Service) {
    for (const { id, data } of groups) {
      const rest = data.services.filter(({ serviceId }) => serviceId !== service.id);
      if (rest.length === data.services.length) continue;
      if (rest.length === 0) flow.removeGroup(id);
      else flow.updateGroup(id, (current) => ({ ...current, services: rest }));
    }
  }

  function toggle(service: Service) {
    if (connected.has(service.id)) disconnectService(service);
    else connectService(service);
  }

  function drop(serviceId: string, position: Position) {
    const service = services.get(serviceId);
    if (service && !connected.has(serviceId)) connectService(service, position);
  }

  return { ...flow, services, connected, toggle, drop };
}
