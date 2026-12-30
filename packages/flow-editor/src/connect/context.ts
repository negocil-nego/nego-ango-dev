"use client";

import { createContext } from "react";
import type { Service } from "@nego-ango/web-core";
import type { Contracts } from "../publisher/useContracts";

interface ConnectContextValue {
  /** Os serviços do catálogo. */
  services: Map<string, Service>;
  contracts: Contracts | null;
  onContract: (serviceId: string) => void;
  onRemove: (serviceId: string) => void;
}

/** O que os cartões precisam. Vai por contexto, porque é o React Flow que cria os nós. */
export const ConnectContext = createContext<ConnectContextValue>({
  services: new Map(),
  contracts: null,
  onContract: () => {},
  onRemove: () => {},
});
