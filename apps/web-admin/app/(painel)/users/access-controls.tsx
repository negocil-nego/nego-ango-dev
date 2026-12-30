"use client";

import type { User } from "@nego-ango/web-core";
import { IconButton } from "@nego-ango/web-core";
import type { Access } from "./use-access";

/** O cargo e o botão que activa ou desactiva a conta, iguais no quadro e na tabela. */
export function AccessControls({ user, access }: { user: User; access: Access }) {
  const locked = access.locked(user);
  const current = user.adminRole;
  // O cargo actual aparece sempre, mesmo quando esta pessoa não o pode dar.
  const others = access.roles.filter(({ id }) => id !== current?.id);
  return (
    <span className="flex items-center gap-2">
      <select
        aria-label={`Cargo de ${user.name}`}
        value={current?.id ?? ""}
        disabled={locked}
        onChange={(event) => access.change(user, { roleId: event.target.value })}
        className="h-9 min-w-0 max-w-48 rounded-full border border-line bg-paper px-3 text-sm disabled:opacity-60"
      >
        <option value="">Cliente</option>
        {[...(current ? [current] : []), ...others].map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <IconButton
        icon={user.active ? "block" : "power"}
        label={`${user.active ? "Desactivar" : "Activar"} a conta de ${user.name}`}
        danger={user.active}
        disabled={locked}
        onClick={() => access.change(user, { active: !user.active })}
      />
    </span>
  );
}

export function AccessState({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium">
      <span
        aria-hidden
        className="size-2.5 rounded-full"
        style={{ background: `var(--status-${active ? "approved" : "rejected"})` }}
      />
      {active ? "Activa" : "Desactivada"}
    </span>
  );
}
