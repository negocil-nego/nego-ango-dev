import type { CSSProperties } from "react";
import type { NegoAngoTheme } from "../theme/index.js";
import { outline } from "./shared.js";

type FieldStyle = "logo" | "logoImage" | "field" | "label" | "input" | "help" | "error";

/** Campos dos formulários e logótipos. */
export function fieldStyles({
  colors,
  components,
}: NegoAngoTheme): Record<FieldStyle, CSSProperties> {
  return {
    // Fundo branco fixo, porque os logótipos foram desenhados para fundos claros.
    logo: {
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      width: 52,
      height: 40,
      padding: 4,
      borderRadius: 8,
      background: "#fff",
    },
    logoImage: { maxWidth: "100%", maxHeight: "100%", objectFit: "contain" },
    field: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 },
    label: { fontWeight: 500 },
    input: {
      font: "inherit",
      boxSizing: "border-box",
      width: "100%",
      height: 48,
      padding: "0 14px",
      border: outline(colors),
      borderRadius: 12,
      outlineColor: colors.secondary,
      background: colors.surface,
      color: "inherit",
      ...components.input,
    },
    help: { color: colors.onSurfaceVariant },
    error: { color: colors.error },
  };
}
