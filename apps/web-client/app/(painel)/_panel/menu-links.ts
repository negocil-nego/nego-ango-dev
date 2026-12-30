import type { IconName } from "@nego-ango/web-core";

export interface MenuLinkData {
  href: string;
  label: string;
  icon: IconName;
}

/** As páginas do projecto aberto. */
export function projectLinks(id: string): MenuLinkData[] {
  return [
    { href: `/projects/${id}/submissions`, label: "Submissões", icon: "inbox" },
    { href: `/projects/${id}/settings`, label: "Definições", icon: "settings" },
  ];
}

export const accountLinks: MenuLinkData[] = [
  { href: "/profile", label: "Os meus dados", icon: "user" },
  { href: "/services", label: "Os meus serviços", icon: "plug" },
];

export const siteLinks: MenuLinkData[] = [{ href: "/", label: "Página inicial", icon: "home" }];
