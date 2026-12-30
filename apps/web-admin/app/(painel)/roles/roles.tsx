"use client";

import type { AdminRoleRow } from "@nego-ango/web-core";
import { PageHeader, api, buttonClass, useApi } from "@nego-ango/web-core";
import Link from "next/link";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { PageState } from "../_ui/page-state";
import { RoleTable } from "./role-table";
import { isWithin } from "./within";

/** Os cargos do painel. Cada um diz que menus se podem abrir e onde se pode alterar. */
export function Roles() {
  const { data: roles, error, mutate } = useApi<AdminRoleRow[]>("/admin/roles");
  const { me, can } = usePermissions();
  const canManage = can("ROLES_MANAGE");
  const action = useAction();

  const editable = (role: AdminRoleRow) =>
    canManage && !role.fullAccess && role.id !== me?.adminRole?.id && isWithin(role, me?.adminRole);
  const remove = (role: AdminRoleRow) =>
    void action.run(async () => {
      await api(`/admin/roles/${role.id}`, "DELETE");
      await mutate();
    });

  return (
    <>
      <PageHeader
        title="Cargos e permissões"
        description="Um cargo define que menus do painel uma pessoa abre e o que pode alterar. As mudanças têm efeito logo no pedido seguinte."
        actions={
          canManage && (
            <Link href="/roles/new" className={`${buttonClass("primary")} rounded-full!`}>
              Novo cargo
            </Link>
          )
        }
      />
      <PageState failure={action.error} error={error} loading={!roles} />
      {roles && <RoleTable roles={roles} busy={action.busy} editable={editable} onRemove={remove} />}
    </>
  );
}
