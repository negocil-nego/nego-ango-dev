"use client";

import { Shell } from "@nego-ango/web-core";
import Link from "next/link";
import { usePathname } from "next/navigation";

const managementNav = [
  { href: "/", label: "Aprovações" },
  { href: "/servicos", label: "Serviços" },
  { href: "/grupos", label: "Grupos" },
  { href: "/formularios", label: "Formulários" },
  { href: "/utilizadores", label: "Utilizadores" },
  { href: "/entregas", label: "Entregas" },
  { href: "/auditoria", label: "Auditoria" },
];

const editorNav = [{ href: "/editor", label: "Projectos" }];

/** Alterna entre a gestão da plataforma e o editor de fluxos, que é o mesmo do web-client. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const editing = pathname === "/editor" || pathname.startsWith("/editor/");
  return (
    <Shell product="Admin" nav={editing ? editorNav : managementNav}>
      <nav
        aria-label="Modo"
        className="flex items-center gap-1 border-b border-line bg-paper px-4 py-1.5 text-sm sm:px-6"
      >
        {[
          { href: "/", label: "Gestão", active: !editing },
          { href: "/editor", label: "Editor de fluxos", active: editing },
        ].map(({ href, label, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "true" : undefined}
            className="rounded-md px-3 py-1 text-muted hover:text-ink aria-[current=true]:bg-accent aria-[current=true]:text-accent-ink"
          >
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </Shell>
  );
}
