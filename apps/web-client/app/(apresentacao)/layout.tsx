import type { Metadata } from "next";
import { SiteShell } from "../_site/SiteShell";
import { Catalog } from "./_landing/Catalog";
import { Closing, SiteFooter } from "./_landing/Closing";
import { Hero } from "./_landing/Hero";
import { SdkSection } from "./_landing/SdkSection";
import { Steps } from "./_landing/Steps";

export const metadata: Metadata = {
  title: "Nego Ango: serviços na sua aplicação, sem construir as telas",
  description:
    "Arraste serviços para um quadro, defina os formulários e mostre-os na sua aplicação com os SDKs para React, React Native e Flutter.",
};

/**
 * A apresentação está no layout, e não na página, para continuar no ecrã quando o endereço
 * muda para /entrar ou /criar-conta. O `children` é só a janela que abre por cima.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <main>
        <Hero />
        <Steps />
        <SdkSection />
        <Catalog />
        <Closing />
      </main>
      <SiteFooter />
      {children}
    </SiteShell>
  );
}
