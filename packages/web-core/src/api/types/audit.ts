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
  | "CONTRACT_APPROVED"
  | "CONTRACT_REJECTED"
  | "PROFILE_APPROVED"
  | "PROFILE_REJECTED"
  | "PROJECT_APPROVED"
  | "PROJECT_REJECTED"
  | "USER_CREATED"
  | "USER_ACCESS_CHANGED"
  | "ROLE_CREATED"
  | "ROLE_UPDATED"
  | "ROLE_DELETED"
  | "DELIVERY_RETRIED";

export interface AuditEntry {
  id: string;
  userName: string;
  action: AuditAction;
  target: string;
  createdAt: string;
}
