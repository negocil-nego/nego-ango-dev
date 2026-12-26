/** Formatos devolvidos pelo backend. Devem acompanhar os records Java com o mesmo nome. */

export type Role = "ADMIN" | "CLIENT";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  role: Role;
  active: boolean;
  createdAt: string;
}

export type FieldType = "text" | "number" | "amount" | "select";

export interface FieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  name: string;
  key: string;
  type: FieldType;
  required: boolean;
  value?: string | null;
  helpText?: string | null;
  options?: FieldOption[] | null;
}

export interface FormDefinition {
  id: string;
  name: string;
  fields: FormField[];
}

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
  forms: FormDefinition[];
}

export interface Catalog {
  groups: ServiceGroup[];
  services: Service[];
  ownServices: Service[];
  forms: FormDefinition[];
}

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

export type DeliveryStatus = "PENDING" | "RETRYING" | "DELIVERED" | "DEAD" | "SKIPPED";

export interface Submission {
  id: string;
  serviceName: string;
  formName: string;
  values: Record<string, string>;
  metadata: Record<string, string>;
  createdAt: string;
  webhookStatus: DeliveryStatus;
  webhookAttempts: number;
  webhookError: string | null;
}

export interface DeadDelivery {
  id: string;
  projectName: string;
  serviceName: string;
  attempts: number;
  lastError: string | null;
  updatedAt: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
}

export type AuditAction =
  | "GROUP_CREATED"
  | "GROUP_UPDATED"
  | "GROUP_DELETED"
  | "FORM_CREATED"
  | "FORM_UPDATED"
  | "FORM_DELETED"
  | "SERVICE_CREATED"
  | "SERVICE_UPDATED"
  | "SERVICE_APPROVED"
  | "SERVICE_REJECTED"
  | "SERVICE_SUSPENDED"
  | "SERVICE_RESUMED"
  | "USER_ACCESS_CHANGED"
  | "DELIVERY_RETRIED";

export interface AuditEntry {
  id: string;
  userName: string;
  action: AuditAction;
  target: string;
  createdAt: string;
}
