"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

const tabs = [
  { path: "", label: "Fluxo" },
  { path: "/credentials", label: "Credenciais" },
  { path: "/submissions", label: "Submissões" },
  { path: "/settings", label: "Definições" },
];

export function useProjectId(): string {
  return useParams<{ id: string }>().id;
}

export function ProjectNav({ basePath }: { basePath: string }) {
  const pathname = usePathname();
  const base = `${basePath}/${useProjectId()}`;

  return (
    <nav
      aria-label="Projecto"
      className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-3"
    >
      {tabs.map(({ path, label }) => (
        <Link
          key={path}
          href={base + path}
          aria-current={pathname === base + path ? "page" : undefined}
          className="whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-sm text-muted hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-medium aria-[current=page]:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
