import type { FormDefinition } from "./forms";

export interface ServiceGroup {
  id: string;
  name: string;
  position: number;
}

export type ServiceStatus = "DRAFT" | "IN_REVIEW" | "APPROVED" | "REJECTED";

export interface Service {
  id: string;
  groupId: string;
  groupName: string;
  ownerName: string | null;
  name: string;
  logo: string | null;
  /** Código para as integrações, como "ZAP_SATELITE". */
  value: string | null;
  forms: FormDefinition[];
  version: number;
  status: ServiceStatus;
  /** Há uma versão aprovada, mesmo que a mais recente ainda não esteja. */
  published: boolean;
  suspended: boolean;
  rejectionReason: string | null;
  submittedAt: string | null;
}

export interface ServiceInput {
  groupId: string;
  name: string;
  logo: string | null;
  /** Código para as integrações, como "ZAP_SATELITE". */
  value: string | null;
  forms: FormDefinition[];
}

export interface Catalog {
  groups: ServiceGroup[];
  services: Service[];
  ownServices: Service[];
  forms: FormDefinition[];
}
