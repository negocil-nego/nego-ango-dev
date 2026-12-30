"use client";

import { themeKey, useDark } from "@nego-ango/web-core";
import { useEffect } from "react";

/** Lê o modo guardado antes de a página ser pintada, para não piscar em claro. */
const script = `try{if(localStorage.getItem("${themeKey}")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;

/** Põe no html o modo escolhido. As cores de cada modo estão no theme.css do web-core. */
export function ThemeSync() {
  const dark = useDark();
  useEffect(() => {
    if (dark) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
  }, [dark]);
  return (
    <script
      // Só corre no HTML do servidor. No browser muda de tipo, porque o React avisa quando desenha scripts.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
