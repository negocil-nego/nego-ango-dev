import type { CSSProperties } from "react";
import type { NegoAngoTheme } from "../theme/index.js";
import { baseButton, outline } from "./shared.js";

type ButtonStyle = "back" | "card" | "serviceCard" | "primary" | "primaryDisabled" | "secondary";

/** Botões e cartões. */
export function buttonStyles({
  colors,
  components,
}: NegoAngoTheme): Record<ButtonStyle, CSSProperties> {
  const card: CSSProperties = {
    ...baseButton(colors),
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 60,
    padding: "10px 12px",
    border: outline(colors),
    background: colors.surface,
    color: "inherit",
    textAlign: "left",
  };
  const primary: CSSProperties = {
    ...baseButton(colors),
    width: "100%",
    border: 0,
    background: colors.primary,
    color: colors.onPrimary,
    fontWeight: 600,
    ...components.filledButton,
  };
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
    card: { ...card, ...components.card },
    // O logótipo em cima e, por baixo, o nome.
    serviceCard: {
      ...card,
      flexDirection: "column",
      justifyContent: "center",
      minWidth: 0,
      padding: "16px 12px",
      borderRadius: 16,
      ...components.card,
    },
    primary,
    // Em modo de teste: vê-se que o botão existe, mas não se pode usar.
    primaryDisabled: { ...primary, opacity: 0.4, cursor: "not-allowed" },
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
