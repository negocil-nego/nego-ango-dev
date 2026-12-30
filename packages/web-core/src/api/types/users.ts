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
