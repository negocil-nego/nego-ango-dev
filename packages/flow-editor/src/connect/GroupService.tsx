"use client";

import { useContext } from "react";
import { IconButton } from "@nego-ango/web-core";
import { LogoTile } from "../palette/LogoTile";
import type { ContractState } from "../publisher/useContracts";
import { ConnectContext } from "./context";

const notes: Partial<Record<ContractState, string>> = {
  NONE: "Modo de teste",
  IN_REVIEW: "Teste, em análise",
  REJECTED: "Teste, recusado",
};

/** O botão do contrato chama mais a atenção enquanto falta enviar o documento. */
const fills = { NONE: "accent", IN_REVIEW: "soft", REJECTED: "danger", APPROVED: "soft" } as const;

/** Um serviço dentro do cartão de um grupo, com o contrato e o botão que o retira. */
export function GroupService({ serviceId }: { serviceId: string }) {
  const { services, contracts, onContract, onRemove } = useContext(ConnectContext);
  const service = services.get(serviceId);
  const name = service?.name ?? "Serviço indisponível";
  const state = contracts?.state(serviceId);
  const note = state && notes[state];
  return (
    <li className="flex items-center gap-3 text-sm">
      <LogoTile large logo={service?.logo ?? null} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium" title={name}>
          {name}
        </span>
        {note && (
          <span className={`block text-xs ${state === "REJECTED" ? "text-danger" : "text-link"}`}>
            {note}
          </span>
        )}
      </span>
      {/* nodrag: senão, carregar num botão começava a arrastar o cartão. */}
      <span className="nodrag flex shrink-0 gap-2">
        {service && state && state !== "OWN" && (
          <IconButton
            fill={fills[state]}
            icon={state === "APPROVED" ? "document-check" : "document"}
            label={`Contrato com ${name}`}
            onClick={() => onContract(serviceId)}
          />
        )}
        <IconButton fill="soft" icon="delete" label={`Retirar ${name}`} onClick={() => onRemove(serviceId)} />
      </span>
    </li>
  );
}
