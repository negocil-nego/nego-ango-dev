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
