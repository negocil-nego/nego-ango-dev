"use client";

import type { User } from "@nego-ango/web-core";
import { Menu, floatingIconClass, menuItemClass, signOut, useApi } from "@nego-ango/web-core";
import { setDark, useDark } from "../../_site/theme";

/** A inicial da pessoa, com o modo escuro e a saída. */
export function AccountMenu() {
  const { data: user } = useApi<User>("/me");
  const dark = useDark();
  return (
    <Menu
      label="Conta"
      align="right"
      triggerClass={floatingIconClass}
      trigger={user?.name.charAt(0).toUpperCase() ?? "…"}
    >
      {user && <p className="truncate px-3 py-2 text-xs text-muted">{user.name}</p>}
      <button type="button" className={menuItemClass} onClick={() => setDark(!dark)}>
        {dark ? "Modo claro" : "Modo escuro"}
      </button>
      <button type="button" className={menuItemClass} onClick={() => void signOut()}>
        Sair
      </button>
    </Menu>
  );
}
