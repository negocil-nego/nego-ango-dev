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
