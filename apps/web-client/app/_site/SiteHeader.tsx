import { buttonClass } from "@nego-ango/web-core/button-class";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/#passos", label: "Como funciona" },
  { href: "/#servicos", label: "Serviços" },
  { href: "/react", label: "Documentação" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Link href="/" className="whitespace-nowrap text-lg font-semibold tracking-tight">
          Nego Ango
        </Link>
        <nav aria-label="Principal" className="hidden gap-6 text-sm text-muted md:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className="hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
          <ThemeToggle />
          <Link href="/entrar" scroll={false} className={buttonClass("ghost")}>
            Entrar
          </Link>
          <Link href="/criar-conta" scroll={false} className={buttonClass("primary")}>
            Criar conta
          </Link>
        </div>
      </div>
    </header>
  );
}
