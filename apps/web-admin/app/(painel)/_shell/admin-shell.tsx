"use client";

import { Brand, Icon } from "@nego-ango/web-core";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PageGuard } from "./page-guard";
import { Sidebar } from "./sidebar";

/** A barra lateral e a página. Dentro de um projecto do editor, a barra encolhe para dar espaço ao quadro. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  // Guardar a página onde o menu foi aberto fecha-o ao mudar de página.
  const open = openAt === pathname;

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 lg:hidden">
        <Link href="/">
          <Brand />
        </Link>
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpenAt(open ? null : pathname)}
          className="flex size-10 items-center justify-center rounded-full hover:bg-accent-soft"
        >
          <Icon name={open ? "close" : "menu"} />
        </button>
      </header>
      <Sidebar pathname={pathname} open={open} compact={pathname.startsWith("/editor/")} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PageGuard>{children}</PageGuard>
      </div>
    </div>
  );
}
