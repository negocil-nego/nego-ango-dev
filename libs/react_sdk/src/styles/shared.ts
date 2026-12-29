import type { CSSProperties } from "react";
import type { NegoAngoColors } from "../theme/index.js";

/** Contorno dos painéis, cartões e campos. */
export function outline(colors: NegoAngoColors): string {
  return `1px solid ${colors.outlineVariant}`;
}

/** O que todos os botões têm em comum. */
export function baseButton(colors: NegoAngoColors): CSSProperties {
  return {
    font: "inherit",
    minHeight: 48,
    padding: "10px 16px",
    borderRadius: 12,
    outlineColor: colors.secondary,
    cursor: "pointer",
  };
}
