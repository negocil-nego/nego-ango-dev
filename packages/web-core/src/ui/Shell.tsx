"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut, useApi } from "../api/client";
import type { User } from "../api/types";
import { Button } from "./index";

export interface NavItem {
  href: string;
  label: string;
}

/** Barra de topo e área de conteúdo, iguais nas duas aplicações. */
export function Shell({
  product,
  nav,
  home = "/",
  actions,
  children,
}: {
  product: string;
  nav: NavItem[];
  home?: string;
  /** Botões extra, antes do nome da pessoa. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { data: user } = useApi<User>("/me");
  // Escolhe o item mais específico, para "/" não ficar sempre activo.
  const active = nav
    .filter(({ href }) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="flex min-h-14 flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
          <Link href={home} className="font-semibold tracking-tight">
            Nego Ango <span className="font-normal text-muted">{product}</span>
          </Link>
          <nav aria-label="Principal" className="order-last flex basis-full gap-1 overflow-x-auto sm:order-none sm:flex-1 sm:basis-0">
            {nav.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={active === href ? "page" : undefined}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-muted hover:text-ink aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-link"
              >
                {label}
              </Link>
            ))}
          </nav>
          <span className="flex-1 sm:hidden" />
          {actions}
          <span className="hidden text-sm text-muted sm:inline">{user?.name}</span>
          <Button small variant="ghost" onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">{children}</main>;
}
