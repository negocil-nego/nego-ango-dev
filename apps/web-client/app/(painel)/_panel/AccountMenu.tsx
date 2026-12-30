"use client";

import type { User } from "@nego-ango/web-core";
import {
  Menu,
  MenuGroup,
  MenuLabel,
  floatingIconClass,
  menuItemClass,
  signOut,
  useApi,
} from "@nego-ango/web-core";
import { useParams } from "next/navigation";
import { AccountCard } from "./AccountCard";
import { DarkSwitch } from "./DarkSwitch";
import { MenuLinks } from "./MenuLinks";
import { accountLinks, projectLinks, siteLinks } from "./menu-links";

/** O menu do avatar: tudo o que não é o quadro, separado por grupos. */
export function AccountMenu() {
  const { id } = useParams<{ id?: string }>();
  const { data: user } = useApi<User>("/me");
  return (
    <Menu
      label="Conta"
      align="right"
      triggerClass={floatingIconClass}
      trigger={user?.name.charAt(0).toUpperCase() ?? "…"}
    >
      {user && <AccountCard user={user} />}
      {id && (
        <MenuGroup label="Este projecto">
          <MenuLinks links={projectLinks(id)} />
        </MenuGroup>
      )}
      <MenuGroup label="A minha conta">
        <MenuLinks links={accountLinks} />
      </MenuGroup>
      <MenuGroup>
        <MenuLinks links={siteLinks} />
        <DarkSwitch />
      </MenuGroup>
      <MenuGroup>
        <button
          type="button"
          className={`${menuItemClass} text-danger`}
          onClick={() => void signOut()}
        >
          <MenuLabel icon="logout" danger>
            Sair
          </MenuLabel>
        </button>
      </MenuGroup>
    </Menu>
  );
}
