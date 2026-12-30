"use client";

import { MenuLabel, menuItemClass } from "@nego-ango/web-core";
import { setDark, useDark } from "../../_site/theme";

/** Interruptor do modo escuro. O menu fica aberto, para se ver o resultado. */
export function DarkSwitch() {
  const dark = useDark();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      className={`group ${menuItemClass}`}
      onClick={(event) => {
        event.stopPropagation();
        setDark(!dark);
      }}
    >
      <MenuLabel icon="moon">Modo escuro</MenuLabel>
      <span className="flex h-5 w-9 rounded-full bg-line p-0.5 transition group-aria-checked:bg-accent">
        <span className="size-4 rounded-full bg-white shadow-sm transition group-aria-checked:translate-x-4" />
      </span>
    </button>
  );
}
