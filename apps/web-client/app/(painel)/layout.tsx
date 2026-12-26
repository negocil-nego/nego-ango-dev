import { Loading, Shell } from "@nego-ango/web-core";
import { Suspense } from "react";

const nav = [
  { href: "/", label: "Projectos" },
  { href: "/servicos", label: "Os meus serviços" },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <Shell product="Projectos" nav={nav}>
        {children}
      </Shell>
    </Suspense>
  );
}
