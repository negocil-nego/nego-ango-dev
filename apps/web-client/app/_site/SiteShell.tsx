import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { ThemeRoot } from "./ThemeRoot";

/** Barra, letra e cores comuns às páginas públicas. A margem de baixo é para a cápsula, que nos ecrãs pequenos fica no fundo. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <ThemeRoot className="flex-1 max-lg:pb-20">
      <SiteHeader />
      {children}
    </ThemeRoot>
  );
}
