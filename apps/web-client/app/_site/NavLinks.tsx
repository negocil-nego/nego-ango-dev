"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "./NavIcon";
import type { NavIconName } from "./NavIcon";
import { stateLayer } from "./site-button";
import { useSection } from "./use-section";

const links: { href: string; label: string; icon: NavIconName }[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/#passos", label: "Como funciona", icon: "steps" },
  { href: "/#services", label: "Serviços", icon: "services" },
  { href: "/react", label: "Documentação", icon: "docs" },
];

const docs = ["/react", "/react-native", "/flutter"];
const sections = ["passos", "services"];

/**
 * As ligações, dentro da cápsula do topo. Nos ecrãs pequenos não cabem lá e passam para uma
 * cápsula igual no fundo do ecrã, onde só a ligação activa mostra o nome.
 */
export function NavLinks() {
  const section = useSection(sections);
  const inDocs = docs.includes(usePathname());
  const active = inDocs ? "/react" : section ? `/#${section}` : "/";
  return (
    <nav
      aria-label="Principal"
      className="site-capsule flex gap-1 text-sm font-medium max-lg:p-1 max-lg:fixed max-lg:bottom-4 max-lg:left-1/2 max-lg:-translate-x-1/2"
    >
      {links.map(({ href, label, icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={href === active ? "true" : undefined}
          className={`group flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-muted transition hover:text-ink aria-[current=true]:bg-accent aria-[current=true]:text-accent-ink ${stateLayer}`}
        >
          <NavIcon name={icon} />
          <span className="max-lg:sr-only max-lg:group-aria-[current=true]:not-sr-only">
            {label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
