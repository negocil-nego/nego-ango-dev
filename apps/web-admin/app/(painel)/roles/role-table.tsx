"use client";

import type { AdminRoleRow } from "@nego-ango/web-core";
import { Badge, ConfirmButton } from "@nego-ango/web-core";
import Link from "next/link";
import { navItems } from "../_shell/nav";
import { DataTable, rowLinkClass } from "../_ui/data-table";
import type { Column } from "../_ui/data-table";

interface RoleTableProps {
  roles: AdminRoleRow[];
  busy: boolean;
  editable: (role: AdminRoleRow) => boolean;
  onRemove: (role: AdminRoleRow) => void;
}

/** Os menus que o cargo abre. Os que também deixam alterar aparecem com destaque. */
function Menus({ role }: { role: AdminRoleRow }) {
  if (role.fullAccess) return <Badge tone="good">Todos os menus, para ver e alterar</Badge>;
  const open = navItems.filter(({ view }) => role.permissions.includes(view));
  return (
    <span className="flex max-w-xl flex-wrap gap-1">
      {open.map(({ href, label, manage }) => {
        const changes = manage !== undefined && role.permissions.includes(manage);
        return (
          <Badge key={href} tone={changes ? "good" : "neutral"}>
            {label}
            {changes && ": altera"}
          </Badge>
        );
      })}
    </span>
  );
}

export function RoleTable({ roles, busy, editable, onRemove }: RoleTableProps) {
  const columns: Column<AdminRoleRow>[] = [
    {
      header: "Cargo",
      cell: ({ id, name, description }) => (
        <>
          <Link href={`/roles/${id}`} className={rowLinkClass}>
            {name}
          </Link>
          {description && <span className="block text-xs text-muted">{description}</span>}
        </>
      ),
    },
    { header: "Menus", cell: (role) => <Menus role={role} /> },
    { header: "Utilizadores", cell: ({ users }) => <span className="tabular-nums">{users}</span> },
    {
      header: "Acções",
      cell: (role) =>
        editable(role) && role.users === 0 ? (
          <span className="relative">
            <ConfirmButton confirmLabel="Eliminar mesmo?" disabled={busy} onConfirm={() => onRemove(role)}>
              Eliminar
            </ConfirmButton>
          </span>
        ) : null,
    },
  ];
  return <DataTable label="Cargos" columns={columns} rows={roles} rowKey={({ id }) => id} />;
}
