import type { CSSProperties } from "react";
import type { NegoAngoTheme } from "../theme/index.js";
import { outline } from "./shared.js";

type FieldStyle =
  "logo" | "largeLogo" | "logoImage" | "field" | "label" | "input" | "search" | "help" | "testMode" | "error";

/** Campos dos formulários e logótipos. */
export function fieldStyles({
  colors,
  components,
}: NegoAngoTheme): Record<FieldStyle, CSSProperties> {
  // Fundo branco fixo, porque os logótipos foram desenhados para fundos claros.
  const logo: CSSProperties = {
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
  };
  const input: CSSProperties = {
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
  };
  return {
    logo,
    largeLogo: { ...logo, width: 88, height: 56 },
    logoImage: { maxWidth: "100%", maxHeight: "100%", objectFit: "contain" },
    field: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 },
    label: { fontWeight: 500 },
    input: { ...input, ...components.input },
    search: {
      ...input,
      marginTop: 16,
      background: colors.surfaceContainer,
      ...components.input,
    },
    help: { color: colors.onSurfaceVariant },
    testMode: { margin: "0 0 16px", color: colors.onSurfaceVariant },
    error: { color: colors.error },
  };
}
