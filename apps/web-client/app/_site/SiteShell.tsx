import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { ThemeRoot } from "./ThemeRoot";

/** Barra de topo, letra e cores comuns à página inicial e à documentação. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <ThemeRoot className="flex-1">
      <SiteHeader />
      {children}
    </ThemeRoot>
  );
}
