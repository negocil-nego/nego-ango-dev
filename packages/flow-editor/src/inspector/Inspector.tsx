"use client";

import type { Catalog, Service, ServiceNode } from "@nego-ango/web-core";
import type { GroupData, GroupFlowNode } from "../graph";
import { GroupInspector } from "./GroupInspector";
import { ServiceInspector } from "./ServiceInspector";

interface InspectorProps {
  group: GroupFlowNode;
  serviceNode: ServiceNode | null;
  services: Map<string, Service>;
  catalog: Catalog;
  onChangeGroup: (data: GroupData) => void;
  onRemoveGroup: () => void;
  onSelectService: (nodeId: string | null) => void;
}

/** Painel da direita: altera o grupo ou o serviço seleccionado. */
export function Inspector({
  group,
  serviceNode,
  services,
  catalog,
  onChangeGroup,
  onRemoveGroup,
  onSelectService,
}: InspectorProps) {
  const shared = { data: group.data, services, onChangeGroup, onSelectService };

  return serviceNode ? (
    <ServiceInspector {...shared} serviceNode={serviceNode} templates={catalog.forms} />
  ) : (
    <GroupInspector {...shared} onRemoveGroup={onRemoveGroup} />
  );
}
