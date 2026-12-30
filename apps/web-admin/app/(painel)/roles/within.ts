import type { AdminRole } from "@nego-ango/web-core";

/** Se `mine` pode dar, alterar ou retirar este cargo. É a mesma regra do RoleManager, no backend. */
export function isWithin(role: AdminRole, mine: AdminRole | null | undefined) {
  if (!mine) return false;
  if (mine.fullAccess) return true;
  return !role.fullAccess && role.permissions.every((permission) => mine.permissions.includes(permission));
}
