import { Brand } from "@nego-ango/web-core/brand";
import { buttonClass } from "@nego-ango/web-core/button-class";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/#passos", label: "Como funciona" },
  { href: "/#services", label: "Serviços" },
  { href: "/react", label: "Documentação" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 md:gap-8 sm:px-6">
        <Link href="/" className="flex text-lg">
          <Brand size={40} />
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
          <Link href="/sign-in" scroll={false} className={`${buttonClass("ghost")} max-sm:px-3!`}>
            Entrar
          </Link>
          <Link href="/sign-up" scroll={false} className={`${buttonClass("primary")} max-sm:px-3! max-[22rem]:hidden`}>
            Criar conta
          </Link>
        </div>
      </div>
    </header>
  );
}
