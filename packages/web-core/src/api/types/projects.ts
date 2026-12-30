import type { FormDefinition } from "./forms";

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
}

export interface Credential {
  id: string;
  name: string;
  apiKey: string;
  /** Só vem preenchida na resposta à criação. */
  apiPassword: string | null;
  createdAt: string;
  revokedAt: string | null;
}
