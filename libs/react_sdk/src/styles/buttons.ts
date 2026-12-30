import type { CSSProperties } from "react";
import type { NegoAngoTheme } from "../theme/index.js";
import { baseButton, outline } from "./shared.js";

type ButtonStyle = "back" | "card" | "primary" | "secondary";

/** Botões e cartões. */
export function buttonStyles({
  colors,
  components,
}: NegoAngoTheme): Record<ButtonStyle, CSSProperties> {
  return {
    back: {
      ...baseButton(colors),
      minHeight: 0,
      margin: "0 0 16px -8px",
      padding: "4px 8px",
      border: 0,
      background: "transparent",
      color: colors.onSurfaceVariant,
    },
    card: {
      ...baseButton(colors),
      display: "flex",
      alignItems: "center",
      gap: 10,
      minHeight: 60,
      padding: "10px 12px",
      border: outline(colors),
      background: colors.surfaceContainer,
      color: "inherit",
      textAlign: "left",
      ...components.card,
    },
    primary: {
      ...baseButton(colors),
      width: "100%",
      border: 0,
      background: colors.primary,
      color: colors.onPrimary,
      fontWeight: 600,
      ...components.filledButton,
    },
    secondary: {
      ...baseButton(colors),
      marginTop: 20,
      padding: "10px 24px",
      border: `1px solid ${colors.secondary}`,
      background: "transparent",
      color: "inherit",
      fontWeight: 600,
      ...components.outlinedButton,
    },
  };
}
