"use client";

import { guardNavigation } from "@nego-ango/flow-editor";
import { Menu, floatingIconClass, menuItemClass } from "@nego-ango/web-core";
import Link from "next/link";
import { useParams } from "next/navigation";

const projectPages = [
  { path: "credentials", label: "Credenciais" },
  { path: "submissions", label: "Submissões" },
  { path: "settings", label: "Definições" },
];

/** As páginas que não são o quadro, escondidas atrás de um botão. */
export function PanelMenu() {
  const { id } = useParams<{ id: string }>();
  const links = [
    ...projectPages.map(({ path, label }) => ({ href: `/projects/${id}/${path}`, label })),
    { href: "/profile", label: "Os meus dados" },
    { href: "/services", label: "Os meus serviços" },
    { href: "/", label: "Página inicial" },
  ];
  return (
    <Menu label="Menu" triggerClass={floatingIconClass} trigger={<MenuIcon />}>
      {links.map(({ href, label }) => (
        <Link key={href} href={href} onNavigate={guardNavigation} className={menuItemClass}>
          {label}
        </Link>
      ))}
    </Menu>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5 stroke-current stroke-[1.75]">
      <path d="M4 6h1M8 6h8M4 10h1M8 10h8M4 14h1M8 14h8" />
    </svg>
  );
}
