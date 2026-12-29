import { Loading, Shell } from "@nego-ango/web-core";
import { Suspense } from "react";
import { ThemeRoot } from "../_site/ThemeRoot";
import { ThemeToggle } from "../_site/ThemeToggle";

const nav = [
  { href: "/projectos", label: "Projectos" },
  { href: "/servicos", label: "Os meus serviços" },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeRoot className="site-panel min-h-dvh">
      <Suspense fallback={<Loading />}>
        <Shell product="Projectos" nav={nav} home="/painel" actions={<ThemeToggle />}>
          {children}
        </Shell>
      </Suspense>
    </ThemeRoot>
  );
}
