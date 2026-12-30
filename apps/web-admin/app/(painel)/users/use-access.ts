"use client";

import type { AdminRoleRow, User } from "@nego-ango/web-core";
import { api, useApi } from "@nego-ango/web-core";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { isWithin } from "../roles/within";

/** Muda o cargo e o acesso de uma conta. Ninguém altera a sua, nem a de quem pode mais. */
export function useAccess(refresh: () => Promise<unknown>) {
  const { me, can } = usePermissions();
  const canManage = can("USERS_MANAGE");
  const { data: roles } = useApi<AdminRoleRow[]>(canManage ? "/admin/roles" : null);
  const { run, busy, error } = useAction();
  const mine = me?.adminRole;

  return {
    error,
    canManage,
    /** Os cargos que esta pessoa pode dar. */
    roles: (roles ?? []).filter((role) => isWithin(role, mine)),
    locked: (user: User) =>
      busy ||
      !canManage ||
      user.id === me?.id ||
      (user.adminRole !== null && !isWithin(user.adminRole, mine)),
    /** O `roleId` vazio deixa a conta como cliente. */
    change: (user: User, access: { roleId?: string; active?: boolean }) =>
      void run(async () => {
        const roleId = access.roleId ?? user.adminRole?.id ?? "";
        await api(`/admin/users/${user.id}`, "PUT", {
          role: roleId ? "ADMIN" : "CLIENT",
          adminRoleId: roleId || null,
          active: access.active ?? user.active,
        });
        await refresh();
      }),
  };
}

export type Access = ReturnType<typeof useAccess>;
