import { buttonClass } from "@nego-ango/web-core/button-class";
import Link from "next/link";

const sections = [
  { href: "#passos", label: "Como funciona" },
  { href: "#sdks", label: "SDKs" },
  { href: "#servicos", label: "Serviços" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Link href="/" className="whitespace-nowrap text-lg font-semibold tracking-tight">
          Nego Ango
        </Link>
        <nav aria-label="Secções" className="hidden gap-6 text-sm text-muted md:flex">
          {sections.map(({ href, label }) => (
            <a key={href} href={href} className="hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex gap-1 sm:gap-2">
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
