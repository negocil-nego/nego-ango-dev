import type { ProjectStatus } from "./projects";
import type { PublisherProfile, ServiceContract } from "./publisher";
import type { User } from "./users";

/** O nome e o logótipo que um serviço tem agora. */
export interface ServiceLabel {
  id: string;
  name: string;
  logo: string | null;
}

/** Um projecto no quadro ou na tabela do web-admin. */
export interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  ownerName: string;
  ownerEmail: string;
  status: ProjectStatus;
  rejectionReason: string | null;
  services: ServiceLabel[];
  publishedVersion: number | null;
  createdAt: string;
}

/** Um serviço de um projecto, com o contrato enviado pelo dono. */
export interface ProjectServiceEntry {
  service: ServiceLabel;
  needsContract: boolean;
  contract: ServiceContract | null;
}

/** Tudo o que o administrador precisa para responder a um projecto. */
export interface ProjectFile {
  id: string;
  name: string;
  description: string | null;
  webhookUrl: string | null;
  baseUrl: string | null;
  createdAt: string;
  status: ProjectStatus;
  rejectionReason: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  publishedVersion: number | null;
  publishedAt: string | null;
  groups: { name: string; services: ProjectServiceEntry[] }[];
  owner: User;
  profile: PublisherProfile | null;
}

/** Um grupo, com o número de projectos que usam cada serviço. */
export interface GroupUsage {
  id: string;
  name: string;
  services: (ServiceLabel & { projects: number })[];
}

/** O que a página inicial do web-admin mostra. */
export interface Overview {
  totals: { users: number; groups: number; services: number; projects: number };
  projectsByStatus: Record<ProjectStatus, number>;
  groups: GroupUsage[];
  /** Nulos para quem não tem permissão para ver utilizadores ou projectos. */
  latestUsers: User[] | null;
  latestProjects: ProjectRow[] | null;
}
