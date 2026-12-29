"use client";

import type { Service } from "@nego-ango/web-core";
import { Button, TextField, move } from "@nego-ango/web-core";
import type { GroupData } from "../graph";
import { ServiceRow } from "./ServiceRow";

interface GroupInspectorProps {
  data: GroupData;
  services: Map<string, Service>;
  onChangeGroup: (data: GroupData) => void;
  onSelectService: (nodeId: string | null) => void;
  onRemoveGroup: () => void;
}

/** Altera o nome do grupo e a ordem dos serviços. */
export function GroupInspector({
  data,
  services,
  onChangeGroup,
  onSelectService,
  onRemoveGroup,
}: GroupInspectorProps) {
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
          {data.services.map((node, index) => (
            <ServiceRow
              key={node.id}
              name={services.get(node.serviceId)?.name ?? "Serviço indisponível"}
              first={index === 0}
              last={index === data.services.length - 1}
              onSelect={() => onSelectService(node.id)}
              onMove={(step) =>
                onChangeGroup({ ...data, services: move(data.services, index, step) })
              }
            />
          ))}
        </ol>
      </div>
      <Button small variant="danger" className="self-start" onClick={onRemoveGroup}>
        Eliminar grupo
      </Button>
    </div>
  );
}
