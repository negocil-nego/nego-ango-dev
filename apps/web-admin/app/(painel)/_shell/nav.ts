import type { IconName, Permission } from "@nego-ango/web-core";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Sem esta permissão, o menu não aparece e a página não abre. */
  view: Permission;
  /** Deixa alterar o que a página mostra. Falta nas que são só de consulta. */
  manage?: Permission;
}

/** As ligações da barra lateral, por secção. A página dos cargos usa a mesma lista. */
export const sections: { title: string; items: NavItem[] }[] = [
  {
    title: "Início",
    items: [{ href: "/", label: "Visão geral", icon: "dashboard", view: "OVERVIEW_VIEW" }],
  },
  {
    title: "Gestão",
    items: [
      { href: "/projects", label: "Projectos", icon: "projects", view: "PROJECTS_VIEW", manage: "PROJECTS_MANAGE" },
      { href: "/users", label: "Utilizadores", icon: "users", view: "USERS_VIEW", manage: "USERS_MANAGE" },
      { href: "/roles", label: "Cargos e permissões", icon: "key", view: "ROLES_VIEW", manage: "ROLES_MANAGE" },
      { href: "/documents", label: "Documentos", icon: "document", view: "DOCUMENTS_VIEW", manage: "DOCUMENTS_MANAGE" },
    ],
  },
  {
    title: "Catálogo",
    items: [
      { href: "/services", label: "Serviços", icon: "services", view: "SERVICES_VIEW", manage: "SERVICES_MANAGE" },
      { href: "/groups", label: "Grupos", icon: "groups", view: "GROUPS_VIEW", manage: "GROUPS_MANAGE" },
      { href: "/forms", label: "Formulários", icon: "forms", view: "FORMS_VIEW", manage: "FORMS_MANAGE" },
      { href: "/reviews", label: "Serviços de clientes", icon: "reviews", view: "REVIEWS_VIEW", manage: "REVIEWS_MANAGE" },
    ],
  },
  {
    title: "Sistema",
    items: [
      { href: "/deliveries", label: "Entregas falhadas", icon: "deliveries", view: "DELIVERIES_VIEW", manage: "DELIVERIES_MANAGE" },
      { href: "/audit", label: "Auditoria", icon: "audit", view: "AUDIT_VIEW" },
      { href: "/editor", label: "Editor de fluxos", icon: "code", view: "EDITOR_USE" },
    ],
  },
];

export const navItems = sections.flatMap(({ items }) => items);

/** A página inicial só está activa no seu próprio endereço; as outras incluem as páginas de dentro. */
export function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
