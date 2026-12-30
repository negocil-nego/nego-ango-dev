"use client";

import type { AdminRoleRow, NewAccount } from "@nego-ango/web-core";
import { Button, Dialog, Notice, SelectField, TextField, api } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";
import { useAction } from "@/lib/use-action";
import { NewUserPassword } from "./new-user-password";

interface NewUserDialogProps {
  /** Os cargos que se podem dar. */
  roles: AdminRoleRow[];
  onCreated: () => Promise<unknown>;
  onClose: () => void;
}

/** Cria uma conta do painel, com o seu cargo. No fim, mostra a senha para entregar à pessoa. */
export function NewUserDialog({ roles, onCreated, onClose }: NewUserDialogProps) {
  const [account, setAccount] = useState<NewAccount | null>(null);
  const action = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    void action.run(async () => {
      setAccount(await api<NewAccount>("/admin/users", "POST", body));
      await onCreated();
    });
  }

  if (account) return <NewUserPassword account={account} onClose={onClose} />;
  return (
    <Dialog title="Novo utilizador do painel" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField label="Nome" name="name" required maxLength={120} autoComplete="off" />
        <TextField label="Email" name="email" type="email" required maxLength={200} autoComplete="off" />
        <TextField label="Telefone (opcional)" name="phone" type="tel" maxLength={30} autoComplete="off" />
        <SelectField
          label="Cargo"
          name="adminRoleId"
          required
          defaultValue=""
          hint="Define que menus esta pessoa abre e o que pode alterar."
        >
          <option value="" disabled>
            Escolha um cargo
          </option>
          {roles.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        {action.error && <Notice>{action.error}</Notice>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={action.busy}>
            {action.busy ? "A criar…" : "Criar utilizador"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
