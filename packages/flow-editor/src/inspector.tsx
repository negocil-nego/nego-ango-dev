"use client";

import type { Catalog, FormDefinition, Service, ServiceNode } from "@nego-ango/web-core";
import { Button, FormBuilder, ServiceBadges, TextField, move } from "@nego-ango/web-core";
import type { GroupData, GroupFlowNode } from "./graph";

/** Painel da direita: altera o grupo ou o serviço seleccionado. */
export function Inspector({
  group,
  serviceNode,
  services,
  catalog,
  onChangeGroup,
  onRemoveGroup,
  onSelectService,
}: {
  group: GroupFlowNode;
  serviceNode: ServiceNode | null;
  services: Map<string, Service>;
  catalog: Catalog;
  onChangeGroup: (data: GroupData) => void;
  onRemoveGroup: () => void;
  onSelectService: (nodeId: string | null) => void;
}) {
  const { data } = group;

  if (serviceNode) {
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
        <FormBuilder forms={serviceNode.forms} templates={catalog.forms} onChange={setForms} />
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

  return (
    <div className="flex flex-col gap-4 p-4">
      <TextField
        label="Nome do grupo"
        value={data.name}
        maxLength={120}
        onChange={(event) => onChangeGroup({ ...data, name: event.target.value })}
      />
      <div>
        <h2 className="mb-2 text-sm font-medium">Serviços, pela ordem em que aparecem</h2>
        {data.services.length === 0 && (
          <p className="text-sm text-muted">Arraste um serviço da esquerda para este grupo.</p>
        )}
        <ol className="flex flex-col gap-1.5">
          {data.services.map((node, index) => {
            const name = services.get(node.serviceId)?.name ?? "Serviço indisponível";
            const reorder = (step: -1 | 1) =>
              onChangeGroup({ ...data, services: move(data.services, index, step) });
            return (
              <li key={node.id} className="flex items-center gap-1 rounded-md bg-paper px-2 py-1">
                <button
                  type="button"
                  className="min-w-0 flex-1 truncate py-1 text-left text-sm"
                  onClick={() => onSelectService(node.id)}
                >
                  {name}
                </button>
                <Button
                  small
                  variant="ghost"
                  disabled={index === 0}
                  aria-label={`Subir ${name}`}
                  onClick={() => reorder(-1)}
                >
                  ↑
                </Button>
                <Button
                  small
                  variant="ghost"
                  disabled={index === data.services.length - 1}
                  aria-label={`Descer ${name}`}
                  onClick={() => reorder(1)}
                >
                  ↓
                </Button>
              </li>
            );
          })}
        </ol>
      </div>
      <Button small variant="danger" className="self-start" onClick={onRemoveGroup}>
        Eliminar grupo
      </Button>
    </div>
  );
}
