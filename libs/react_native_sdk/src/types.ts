/** Contrato entre os SDKs e as rotas /api/public do backend. */

export type FieldType = 'text' | 'number' | 'amount' | 'select' | 'switch';

export interface FieldOption {
  id?: string | null;
  label: string;
  value: string;
}

/** Num campo switch, as opções a mostrar quando se escolhe `optionId` no campo de que depende. */
export interface SwitchCase {
  optionId: string;
  options: FieldOption[];
}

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
  options?: FieldOption[] | null;
  /** Id do campo que tem de estar preenchido antes deste. */
  dependenceFormId?: string | null;
  switch?: SwitchCase[] | null;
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
  /**
   * Falso só quando o contrato com a empresa do serviço está aprovado. Verdadeiro ou em falta, o
   * formulário abre mas não se envia. O backend volta a confirmar em cada envio.
   */
  testMode?: boolean;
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
