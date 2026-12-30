"use client";

import { EmptyState, Loading, Notice, PageBody, errorMessage } from "@nego-ango/web-core";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { isActive, navItems } from "./nav";
import { usePermissions } from "./use-permissions";

/** Só mostra a página a quem tem a permissão do seu menu. A página inicial passa à primeira que se pode abrir. */
export function PageGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { me, error, can } = usePermissions();
  const page = navItems.find(({ href }) => isActive(pathname, href));
  const allowed = !page || can(page.view);
  const first = navItems.find(({ view }) => can(view))?.href;
  const next = me && !allowed && pathname === "/" ? first : undefined;

  useEffect(() => {
    if (next) router.replace(next);
  }, [next, router]);

  if (me && allowed) return children;
  return (
    <PageBody>
      {error ? (
        <Notice>{errorMessage(error)}</Notice>
      ) : !me || next ? (
        <Loading />
      ) : (
        <EmptyState title="Sem acesso a esta página">
          O cargo {me.adminRole?.name} não inclui esta permissão. Peça-a a quem gere os cargos.
        </EmptyState>
      )}
    </PageBody>
  );
}
