export type DeliveryStatus = "PENDING" | "RETRYING" | "DELIVERED" | "DEAD" | "SKIPPED";

export interface Submission {
  id: string;
  serviceId: string;
  serviceName: string;
  formName: string;
  values: Record<string, string>;
  metadata: Record<string, string>;
  createdAt: string;
  webhookStatus: DeliveryStatus;
  webhookAttempts: number;
  webhookError: string | null;
}

/** Os números de um projecto. Os serviços vêm do mais para o menos usado. */
export interface SubmissionSummary {
  total: number;
  byStatus: Record<DeliveryStatus, number>;
  services: ServiceTotal[];
}

export interface ServiceTotal {
  id: string;
  name: string;
  logo: string | null;
  submissions: number;
}

export interface DeadDelivery {
  id: string;
  projectName: string;
  serviceName: string;
  attempts: number;
  lastError: string | null;
  updatedAt: string;
}
