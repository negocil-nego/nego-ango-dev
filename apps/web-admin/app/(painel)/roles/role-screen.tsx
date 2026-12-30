"use client";

import type { AdminRoleRow } from "@nego-ango/web-core";
import { Icon, Notice, PageHeader, api, useApi } from "@nego-ango/web-core";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { usePermissions } from "../_shell/use-permissions";
import { PageState } from "../_ui/page-state";
import { RoleForm } from "./role-form";
import type { RoleInput } from "./role-form";
import { isWithin } from "./within";

/** Porque é que este cargo só se pode consultar. Vazio quando se pode alterar. */
function lockReason(role: AdminRoleRow | undefined, access: ReturnType<typeof usePermissions>) {
  const mine = access.me?.adminRole;
  if (!access.can("ROLES_MANAGE")) return "O seu cargo só deixa consultar os cargos.";
  if (role?.fullAccess) return "Este cargo tem sempre todas as permissões e não se altera.";
  if (role && role.id === mine?.id) return "Não pode alterar o seu próprio cargo.";
  if (role && !isWithin(role, mine)) return "Este cargo tem permissões que o seu não tem.";
  return undefined;
}

/** Cria ou altera um cargo. */
export function RoleScreen() {
  const { id } = useParams<{ id?: string }>();
  const router = useRouter();
  const access = usePermissions();
  const { data: roles, error, mutate } = useApi<AdminRoleRow[]>("/admin/roles");
  // O Next.js guarda a página ao navegar; mudar isto limpa o formulário depois de guardar.
  const [savedCount, setSavedCount] = useState(0);
  const role = roles?.find((candidate) => candidate.id === id);
  const locked = lockReason(role, access);

  async function save(input: RoleInput) {
    await api(role ? `/admin/roles/${role.id}` : "/admin/roles", role ? "PUT" : "POST", input);
    await mutate();
    setSavedCount((count) => count + 1);
    router.push("/roles");
  }

  return (
    <>
      <Link href="/roles" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <Icon name="back" className="size-4" />
        Cargos e permissões
      </Link>
      <PageHeader title={role?.name ?? (id ? "Cargo" : "Novo cargo")} />
      <PageState error={error} loading={!roles} />
      {roles && id && !role && <Notice>Cargo não encontrado.</Notice>}
      {roles && (role || !id) && (
        <RoleForm
          key={`${role?.id}:${savedCount}`}
          role={role}
          locked={locked}
          grantable={access.me?.adminRole?.permissions ?? []}
          onSave={save}
        />
      )}
    </>
  );
}
