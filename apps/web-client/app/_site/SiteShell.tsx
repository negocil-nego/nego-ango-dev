import { Funnel_Display } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { ThemeRoot } from "./ThemeRoot";
import "./site.css";

const display = Funnel_Display({ variable: "--font-display", subsets: ["latin"] });

/** Barra de topo, letra e cores comuns à página inicial e à documentação. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <ThemeRoot className={`${display.variable} flex-1 bg-paper text-ink`}>
      <SiteHeader />
      {children}
    </ThemeRoot>
  );
}
