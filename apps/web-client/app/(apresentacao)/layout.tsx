import type { Metadata } from "next";
import { Funnel_Display } from "next/font/google";
import { Catalog } from "./_landing/Catalog";
import { Closing, SiteFooter } from "./_landing/Closing";
import { Hero } from "./_landing/Hero";
import { SdkSection } from "./_landing/SdkSection";
import { SiteHeader } from "./_landing/SiteHeader";
import { Steps } from "./_landing/Steps";
import "./_landing/landing.css";

const display = Funnel_Display({ variable: "--font-display", subsets: ["latin"] });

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
    <div className={`landing ${display.variable} flex-1 bg-paper text-ink`}>
      <SiteHeader />
      <main>
        <Hero />
        <Steps />
        <SdkSection />
        <Catalog />
        <Closing />
      </main>
      <SiteFooter />
      {children}
    </div>
  );
}
