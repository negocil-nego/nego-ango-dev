import { Brand } from "@nego-ango/web-core/brand";
import Link from "next/link";
import { BySession } from "./BySession";
import { NavLinks } from "./NavLinks";
import { SessionAvatar } from "./SessionAvatar";
import { siteButton } from "./site-button";
import { ThemeToggle } from "./ThemeToggle";

/** Uma cápsula preta que flutua sobre a página, com a marca, as ligações e a conta. */
export function SiteHeader() {
  return (
    <header className="pointer-events-none sticky top-0 z-10 px-4 sm:px-6">
      <div className="mx-auto flex h-20 max-w-6xl items-center">
        <div className="site-capsule site-dark flex w-full items-center justify-between gap-2 p-1.5">
          <Link href="/" className="flex rounded-full pl-2 pr-3 text-ink">
            <Brand size={30} />
          </Link>
          <NavLinks />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <BySession guest={<GuestLinks />} member={<SessionAvatar />} />
          </div>
        </div>
      </div>
    </header>
  );
}

/** "Entrar" é o botão cheio, com ícone. "Criar conta" já tem destaque no topo da página inicial. */
function GuestLinks() {
  return (
    <>
      <Link
        href="/sign-up"
        scroll={false}
        className={`${siteButton("outlined")} max-sm:px-3! max-[24.375rem]:hidden`}
      >
        Criar conta
      </Link>
      <Link href="/sign-in" scroll={false} className={siteButton("filled")}>
        <SignInIcon />
        Entrar
      </Link>
    </>
  );
}

function SignInIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="-ml-1 size-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] max-sm:hidden"
    >
      <path d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5M4 12h11M11 8l4 4-4 4" />
    </svg>
  );
}
