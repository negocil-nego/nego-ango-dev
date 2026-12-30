import { Loading, PageBody, floatingClass } from "@nego-ango/web-core";
import Link from "next/link";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { HomeLink } from "./HomeLink";

/** Páginas abertas a partir do menu. Só têm o caminho de volta para o quadro. */
export function DetailPage({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="flex items-center gap-3 p-4">
        <HomeLink compact />
        <Link href="/dashboard" className={floatingClass}>
          <span aria-hidden>←</span> Voltar ao quadro
        </Link>
      </header>
      <PageBody>
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </PageBody>
    </>
  );
}
