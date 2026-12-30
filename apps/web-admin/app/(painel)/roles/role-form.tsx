"use client";

import type { AdminRoleRow, Permission } from "@nego-ango/web-core";
import { Button, Notice, TextField } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";
import { useAction } from "@/lib/use-action";
import { Card } from "../_ui/card";
import { PermissionTable } from "./permission-table";

export interface RoleInput {
  name: string;
  description: string;
  permissions: Permission[];
}

interface RoleFormProps {
  role?: AdminRoleRow;
  /** O motivo para só se poder consultar. */
  locked?: string;
  /** As permissões de quem está a editar. Só essas se podem dar. */
  grantable: Permission[];
  onSave: (input: RoleInput) => Promise<void>;
}

export function RoleForm({ role, locked, grantable, onSave }: RoleFormProps) {
  const [name, setName] = useState(role?.name ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [permissions, setPermissions] = useState<Permission[]>(role?.permissions ?? []);
  const action = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    void action.run(() => onSave({ name, description, permissions }));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {locked && <Notice tone="neutral">{locked}</Notice>}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Nome do cargo"
            required
            maxLength={60}
            disabled={Boolean(locked)}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <TextField
            label="Descrição (opcional)"
            maxLength={200}
            disabled={Boolean(locked)}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
      </Card>
      <Card title="Permissões">
        <PermissionTable
          value={permissions}
          grantable={locked ? [] : grantable}
          onChange={setPermissions}
        />
      </Card>
      {action.error && <Notice>{action.error}</Notice>}
      {!locked && (
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            variant="primary"
            className="rounded-full!"
            disabled={action.busy || permissions.length === 0}
          >
            {action.busy ? "A guardar…" : "Guardar cargo"}
          </Button>
          {permissions.length === 0 && (
            <span className="text-sm text-muted">Escolha pelo menos uma permissão.</span>
          )}
        </div>
      )}
    </form>
  );
}
