"use client";

import type { ReactNode } from "react";
import { themeKey, useDark } from "./theme";

/**
 * Aplica o modo guardado antes de a página ser pintada, para não piscar em claro.
 * O script só corre quando vem no HTML do servidor. No browser, o tipo muda para texto,
 * porque o React avisa quando desenha scripts.
 */
const script = `try{if(localStorage.getItem("${themeKey}")==="dark")document.currentScript.parentElement.dataset.theme="dark"}catch{}`;

/** O elemento que envolve o site e diz ao CSS qual é o modo, com data-theme. */
export function ThemeRoot({ className, children }: { className: string; children: ReactNode }) {
  const dark = useDark();
  return (
    <div
      className={`site ${className}`}
      data-theme={dark ? "dark" : undefined}
      // O script pode pôr o atributo antes de o React arrancar.
      suppressHydrationWarning
    >
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: script }}
      />
      {children}
    </div>
  );
}
