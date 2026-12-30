/** Formatos devolvidos pelo backend. Devem acompanhar os records Java com o mesmo nome. */
export type Role = "ADMIN" | "CLIENT";

/** Um menu do web-admin. `VIEW` deixa ver, e `MANAGE` deixa alterar. */
type Managed =
  | "PROJECTS"
  | "USERS"
  | "ROLES"
  | "DOCUMENTS"
  | "SERVICES"
  | "GROUPS"
  | "FORMS"
  | "REVIEWS"
  | "DELIVERIES";

export type Permission =
  | `${Managed}_VIEW`
  | `${Managed}_MANAGE`
  | "OVERVIEW_VIEW"
  | "AUDIT_VIEW"
  | "EDITOR_USE";

/** O cargo de quem usa o web-admin. */
export interface AdminRole {
  id: string;
  name: string;
  /** Tem todas as permissões e não se altera. */
  fullAccess: boolean;
  permissions: Permission[];
}

/** Um cargo na página de cargos, com o número de contas que o têm. */
export interface AdminRoleRow extends AdminRole {
  description: string | null;
  users: number;
}

/** Resposta à criação de uma conta do painel. A senha só se vê aqui. */
export interface NewAccount {
  user: User;
  password: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  role: Role;
  /** Nulo nas contas de cliente. */
  adminRole: AdminRole | null;
  active: boolean;
  createdAt: string;
}
