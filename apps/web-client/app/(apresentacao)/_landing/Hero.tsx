import { buttonClass } from "@nego-ango/web-core/button-class";
import Link from "next/link";
import { FlowDemo } from "./flow-demo/FlowDemo";

export function Hero() {
  return (
    <section className="site-hero">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        <h1 className="max-w-4xl text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
          <span className="block">Desenhe o fluxo.</span>{" "}
          <span className="block">
            <span className="whitespace-nowrap">Mostre-o</span> na sua aplicação.
          </span>
        </h1>
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-lg text-muted">
            Arraste serviços para um quadro, defina os formulários e publique. Os SDKs para React,
            React Native e Flutter tratam das telas.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/sign-up"
              scroll={false}
              className={`${buttonClass("primary")} h-12 px-6 text-base`}
            >
              Criar conta
            </Link>
            <a href="#sdks" className={`${buttonClass("secondary")} h-12 px-6 text-base`}>
              Ver o código
            </a>
          </div>
        </div>
        <FlowDemo />
      </div>
    </section>
  );
}
