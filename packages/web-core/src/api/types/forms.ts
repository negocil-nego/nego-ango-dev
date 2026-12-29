export type FieldType = "text" | "number" | "amount" | "select" | "switch";

export interface FieldOption {
  /** As opções antigas não têm id. */
  id?: string | null;
  label: string;
  value: string;
}

/** As opções a mostrar quando se escolhe `optionId` no campo de que este depende. */
export interface SwitchCase {
  optionId: string;
  options: FieldOption[];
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
  /** Id do campo que tem de estar preenchido antes deste. */
  dependenceFormId?: string | null;
  switch?: SwitchCase[] | null;
}

export interface FormDefinition {
  id: string;
  name: string;
  fields: FormField[];
}
