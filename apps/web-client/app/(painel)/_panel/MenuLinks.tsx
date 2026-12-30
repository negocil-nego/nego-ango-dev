"use client";

import { guardNavigation } from "@nego-ango/flow-editor";
import { MenuLabel, menuItemClass } from "@nego-ango/web-core";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MenuLinkData } from "./menu-links";

/** As ligações de um grupo. Avisam se houver alterações por guardar no quadro. */
export function MenuLinks({ links }: { links: MenuLinkData[] }) {
  const pathname = usePathname();
  return links.map(({ href, label, icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "true" : undefined}
      onNavigate={guardNavigation}
      className={menuItemClass}
    >
      <MenuLabel icon={icon}>{label}</MenuLabel>
    </Link>
  ));
}
