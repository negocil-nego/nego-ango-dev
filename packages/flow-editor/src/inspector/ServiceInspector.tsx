"use client";

import type { FormDefinition, Service, ServiceNode } from "@nego-ango/web-core";
import { Button, FormBuilder, ServiceBadges } from "@nego-ango/web-core";
import type { GroupData } from "../graph";

interface ServiceInspectorProps {
  data: GroupData;
  services: Map<string, Service>;
  onChangeGroup: (data: GroupData) => void;
  onSelectService: (nodeId: string | null) => void;
  serviceNode: ServiceNode;
  templates: FormDefinition[];
}

/** Altera os formulários de um serviço, só neste projecto. */
export function ServiceInspector({
  data,
  services,
  serviceNode,
  templates,
  onChangeGroup,
  onSelectService,
}: ServiceInspectorProps) {
  const service = services.get(serviceNode.serviceId);
  const setForms = (forms: FormDefinition[]) =>
    onChangeGroup({
      ...data,
      services: data.services.map((node) =>
        node.id === serviceNode.id ? { ...node, forms } : node,
      ),
    });
  return (
    <div className="flex flex-col gap-4 p-4">
      <Button small variant="ghost" className="self-start" onClick={() => onSelectService(null)}>
        ← {data.name}
      </Button>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-semibold">{service?.name ?? "Serviço indisponível"}</h2>
        {service && !service.published && <ServiceBadges service={service} />}
      </div>
      <p className="text-xs text-muted">
        As alterações aos formulários valem só para este projecto.
      </p>
      <FormBuilder forms={serviceNode.forms} templates={templates} onChange={setForms} />
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {service && (
          <Button small onClick={() => setForms(service.forms)}>
            Repor formulários originais
          </Button>
        )}
        <Button
          small
          variant="danger"
          onClick={() => {
            onChangeGroup({
              ...data,
              services: data.services.filter(({ id }) => id !== serviceNode.id),
            });
            onSelectService(null);
          }}
        >
          Retirar do grupo
        </Button>
      </div>
    </div>
  );
}
