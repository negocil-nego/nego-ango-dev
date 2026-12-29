import { Brand } from "@nego-ango/web-core/brand";
import { buttonClass } from "@nego-ango/web-core/button-class";
import Link from "next/link";

export function Closing() {
  return (
    <section className="site-dark site-board bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-24 sm:px-6 sm:py-32">
        <h2 className="max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
          O primeiro fluxo começa num quadro vazio
        </h2>
        <Link
          href="/sign-up"
          scroll={false}
          className={`${buttonClass("primary")} h-12 px-6 text-base`}
        >
          Criar conta
        </Link>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-ink">
          <Brand />
        </p>
        <p>As empresas mostradas são inventadas e servem só de exemplo.</p>
      </div>
    </footer>
  );
}
