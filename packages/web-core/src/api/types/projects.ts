import type { FormDefinition } from "./forms";

/** `DRAFT` é um projecto que nunca foi publicado. */
export type ProjectStatus = "DRAFT" | "IN_REVIEW" | "APPROVED" | "REJECTED";

export interface ServiceNode {
  id: string;
  serviceId: string;
  forms: FormDefinition[];
}

export interface GroupNode {
  id: string;
  name: string;
  connected: boolean;
  x: number;
  y: number;
  services: ServiceNode[];
}

export interface FlowGraph {
  groups: GroupNode[];
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  publishedVersion: number | null;
  publishedAt: string | null;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  webhookUrl: string | null;
  webhookSecret: string;
  draft: FlowGraph;
  draftRevision: number;
  publishedVersion: number | null;
  publishedAt: string | null;
  unpublishedChanges: boolean;
  /** O projectId dos SDKs. Pode ser trocado; o `id` nunca muda. */
  sdkId: string;
  sdkIdEnabled: boolean;
  /** O backend escolhido para os SDKs. Nulo quando é o da plataforma. */
  baseUrl: string | null;
  /** Enquanto não for APPROVED, todos os serviços ficam em modo de teste. */
  reviewStatus: ProjectStatus;
  rejectionReason: string | null;
}

/** Resposta à criação de um projecto, com a primeira credencial. */
export interface NewProject {
  id: string;
  credential: Credential;
}

export interface Credential {
  id: string;
  name: string;
  apiKey: string;
  /** Só vem preenchida quando acaba de ser criada ou trocada. */
  apiPassword: string | null;
  createdAt: string;
  /** Preenchida enquanto estiver desactivada. */
  revokedAt: string | null;
}
