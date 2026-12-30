import { Loading, PageBody, floatingClass } from "@nego-ango/web-core";
import Link from "next/link";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { AccountMenu } from "./AccountMenu";
import { HomeLink } from "./HomeLink";

/** Páginas abertas a partir do menu. Têm o caminho de volta para o quadro e o menu do avatar. */
export function DetailPage({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <>
      <header className="flex items-center gap-3 p-4">
        <HomeLink compact />
        <Link href="/dashboard" className={floatingClass}>
          <span aria-hidden>←</span> Voltar ao quadro
        </Link>
        <div className="ml-auto">
          <AccountMenu />
        </div>
      </header>
      <PageBody wide={wide}>
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </PageBody>
    </>
  );
}
