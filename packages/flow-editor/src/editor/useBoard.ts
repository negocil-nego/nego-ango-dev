"use client";

import { useReactFlow } from "@xyflow/react";
import { useCallback, useMemo, useState } from "react";
import type { Catalog, FlowGraph } from "@nego-ango/web-core";
import { isGroup, newGroupNode, newServiceNode, nextPosition } from "../graph";
import type { EditorContextValue } from "../nodes";
import type { DragItem } from "../palette/drag";
import { useGraph } from "./useGraph";

export const fitOptions = { maxZoom: 1, padding: 0.2 };

/** O que se faz no quadro: juntar grupos e serviços, e escolher o que se altera. */
export function useBoard(draft: FlowGraph, catalog: Catalog) {
  const flow = useGraph(draft);
  const { nodes, updateGroup, selectGroup, insertGroup } = flow;
  const { fitView } = useReactFlow();
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const services = useMemo(
    () => new Map([...catalog.ownServices, ...catalog.services].map((item) => [item.id, item])),
    [catalog],
  );

  const addService = useCallback(
    (groupId: string, serviceId: string) => {
      const service = services.get(serviceId);
      if (!service) return;
      updateGroup(groupId, (data) =>
        data.services.some((node) => node.serviceId === serviceId)
          ? data
          : { ...data, services: [...data.services, newServiceNode(serviceId, service.forms)] },
      );
    },
    [services, updateGroup],
  );

  function addGroup(item: DragItem, position: { x: number; y: number }) {
    const service = item.kind === "service" ? services.get(item.serviceId) : undefined;
    const name = item.kind === "group" ? item.name : (service?.groupName ?? "Grupo");
    const group = newGroupNode(name === "Grupo vazio" ? "Novo grupo" : name, position);
    if (service) group.data.services = [newServiceNode(service.id, service.forms)];
    insertGroup(group);
    setSelectedService(null);
  }

  const selectedGroup = nodes.find((node) => isGroup(node) && node.selected);
  const group = selectedGroup && isGroup(selectedGroup) ? selectedGroup : null;
  const serviceNode = group?.data.services.find(({ id }) => id === selectedService) ?? null;

  /** Um clique na paleta junta o serviço ao grupo seleccionado, se houver um. */
  function addFromClick(item: DragItem) {
    if (item.kind === "service" && group) addService(group.id, item.serviceId);
    else {
      addGroup(item, nextPosition(nodes));
      void fitView(fitOptions);
    }
  }

  const context = useMemo<EditorContextValue>(
    () => ({
      services,
      selectedService,
      selectService: (groupId, nodeId) => {
        selectGroup(groupId);
        setSelectedService(nodeId);
      },
      dropOnGroup: (groupId, item) => {
        if (item.kind === "service") addService(groupId, item.serviceId);
      },
    }),
    [services, selectedService, selectGroup, addService],
  );

  return {
    ...flow,
    services,
    group,
    serviceNode,
    context,
    addGroup,
    addFromClick,
    setSelectedService,
  };
}
