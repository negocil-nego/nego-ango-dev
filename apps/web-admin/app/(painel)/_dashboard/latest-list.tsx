import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "../_ui/card";

interface LatestListProps {
  title: string;
  href: string;
  empty: string;
  children: ReactNode[];
}

/** Uma das duas listas do fundo da página inicial. */
export function LatestList({ title, href, empty, children }: LatestListProps) {
  return (
    <Card
      title={title}
      aside={
        <Link
          href={href}
          className="flex h-9 items-center rounded-full border border-line px-4 text-sm hover:bg-accent-soft"
        >
          Ver todos
        </Link>
      }
    >
      {children.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">{children}</ul>
      )}
    </Card>
  );
}
