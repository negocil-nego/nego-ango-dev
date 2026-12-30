"use client";

import { guardNavigation } from "@nego-ango/flow-editor";
import { Brand } from "@nego-ango/web-core";
import Link from "next/link";

/** O logótipo, que leva à página inicial do site. Avisa se houver alterações por guardar. */
export function HomeLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" title="Página inicial" onNavigate={guardNavigation} className="flex shrink-0">
      <Brand size={36} compact={compact} />
    </Link>
  );
}
