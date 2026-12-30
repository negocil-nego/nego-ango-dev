"use client";

import { useApi } from "@nego-ango/web-core";
import type { Catalog, ReviewStatus, ServiceContract } from "@nego-ango/web-core";

/** `NONE` é um serviço sem documento enviado; `OWN` é do próprio, por isso não precisa de contrato. */
export type ContractState = ReviewStatus | "NONE" | "OWN";

export interface Contracts {
  /** Vazio enquanto não se sabe. */
  state: (serviceId: string) => ContractState | undefined;
  find: (serviceId: string) => ServiceContract | undefined;
  refresh: () => void;
}

/** Os contratos desta conta. Valem em todos os projectos dela. */
export function useContracts(catalog: Catalog): Contracts {
  const { data, mutate } = useApi<ServiceContract[]>("/client/contracts");
  const find = (serviceId: string) => data?.find((contract) => contract.serviceId === serviceId);
  return {
    find,
    state: (serviceId) => {
      if (catalog.ownServices.some(({ id }) => id === serviceId)) return "OWN";
      return data && (find(serviceId)?.status ?? "NONE");
    },
    refresh: () => void mutate(),
  };
}

/** Nos SDKs, um serviço em modo de teste abre mas não deixa concluir a operação. */
export function isTesting(state: ContractState | undefined): boolean {
  return state !== undefined && state !== "OWN" && state !== "APPROVED";
}
