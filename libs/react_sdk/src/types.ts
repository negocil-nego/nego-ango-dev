/** Contrato entre os SDKs e as rotas /api/public do backend. */

export type FieldType = "text" | "number" | "amount" | "select";

export interface FormField {
  id: string;
  /** Texto apresentado, por exemplo "Referência". */
  name: string;
  /** Nome do valor enviado, por exemplo "reference". */
  key: string;
  type: FieldType;
  required: boolean;
  value?: string | null;
  helpText?: string | null;
  options?: { label: string; value: string }[] | null;
}

export interface ServiceForm {
  id: string;
  name: string;
  fields: FormField[];
}

export interface Service {
  id: string;
  name: string;
  logo?: string | null;
  forms: ServiceForm[];
}

export interface ServiceGroup {
  id: string;
  name: string;
  services: Service[];
}

export interface Project {
  id: string;
  name: string;
  groups: ServiceGroup[];
}

export interface Credentials {
  projectId: string;
  apiKey: string;
  apiPassword: string;
}

export interface SubmissionInput {
  serviceId: string;
  formId: string;
  values: Record<string, string>;
  metadata?: Record<string, string>;
}

export interface Submission {
  submissionId: string;
}
