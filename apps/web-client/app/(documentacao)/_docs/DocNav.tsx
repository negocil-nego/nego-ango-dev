"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sdks = [
  { href: "/react", label: "React" },
  { href: "/react-native", label: "React Native" },
  { href: "/flutter", label: "Flutter" },
];

/** As três páginas têm estas secções, com os mesmos ids. */
const sections = [
  { id: "instalacao", label: "Instalação" },
  { id: "tema", label: "Tema" },
  { id: "modos", label: "Claro e escuro" },
  { id: "cores", label: "Cores" },
  { id: "componentes", label: "Componentes" },
  { id: "opcoes", label: "Opções" },
  { id: "seguranca", label: "Segurança" },
];

/** Coluna da esquerda, só em ecrãs grandes. */
export function DocSidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-16 hidden max-h-[calc(100dvh-4rem)] w-48 shrink-0 self-start overflow-y-auto py-14 text-sm lg:block">
      <nav aria-label="SDKs">
        <p className="mb-3 font-semibold">SDKs</p>
        <ul className="border-l border-line">
          {sdks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="-ml-px block border-l border-transparent py-1.5 pl-4 text-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Nesta página" className="mt-8">
        <p className="mb-3 font-semibold">Nesta página</p>
        <ul className="border-l border-line">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} className="block py-1.5 pl-4 text-muted hover:text-ink">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

/** Separadores para trocar de SDK, no topo de cada página. */
export function SdkTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Escolher o SDK" className="mt-8 flex gap-6 border-b border-line text-sm">
      {sdks.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="-mb-px border-b-2 border-transparent pb-3 font-medium text-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
