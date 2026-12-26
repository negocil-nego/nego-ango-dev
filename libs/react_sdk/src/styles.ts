import { useMemo } from "react";
import type { CSSProperties } from "react";
import { useTheme } from "./theme.js";
import type { NegoAngoTheme } from "./theme.js";

type StyleName =
  | "root" | "heading" | "back" | "title" | "subtitle" | "group" | "groupName" | "grid"
  | "card" | "logo" | "logoImage" | "field" | "label" | "input" | "help" | "error"
  | "message" | "symbol" | "primary" | "secondary";

/** Junta as medidas, as cores do tema e o que cada componente do tema acrescentar. */
function createStyles({
  brightness,
  colors,
  components,
}: NegoAngoTheme): Record<StyleName, CSSProperties> {
  const line = `1px solid ${colors.outlineVariant}`;
  const button: CSSProperties = {
    font: "inherit",
    minHeight: 48,
    padding: "10px 16px",
    borderRadius: 12,
    outlineColor: colors.secondary,
    cursor: "pointer",
  };

  return {
    root: {
      font: "inherit",
      boxSizing: "border-box",
      padding: "clamp(20px, 5%, 32px)",
      border: line,
      borderRadius: 24,
      background: colors.surface,
      color: colors.onSurface,
      colorScheme: brightness,
      ...components.panel,
    },
    heading: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
    back: {
      ...button,
      minHeight: 0,
      margin: "0 0 16px -8px",
      padding: "4px 8px",
      border: 0,
      background: "transparent",
      color: colors.onSurfaceVariant,
    },
    title: {
      margin: 0,
      fontSize: "1.375em",
      fontWeight: 600,
      lineHeight: 1.25,
      ...components.title,
    },
    subtitle: { margin: "4px 0 0", color: colors.onSurfaceVariant },
    group: { marginTop: 24 },
    groupName: { margin: "0 0 12px", fontSize: "1.05em", fontWeight: 600 },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 160px), 1fr))",
      gap: 12,
    },
    card: {
      ...button,
      display: "flex",
      alignItems: "center",
      gap: 10,
      minHeight: 60,
      padding: "10px 12px",
      border: line,
      background: colors.surfaceContainer,
      color: "inherit",
      textAlign: "left",
      ...components.card,
    },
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
      border: line,
      borderRadius: 12,
      outlineColor: colors.secondary,
      background: colors.surface,
      color: "inherit",
      ...components.input,
    },
    help: { color: colors.onSurfaceVariant },
    error: { color: colors.error },
    message: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "32px 0",
      textAlign: "center",
    },
    symbol: {
      width: 56,
      height: 56,
      marginBottom: 16,
      fill: "none",
      stroke: colors.secondary,
      strokeWidth: 2,
    },
    primary: {
      ...button,
      width: "100%",
      border: 0,
      background: colors.primary,
      color: colors.onPrimary,
      fontWeight: 600,
      ...components.filledButton,
    },
    secondary: {
      ...button,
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

export function useStyles() {
  const theme = useTheme();
  return useMemo(() => createStyles(theme), [theme]);
}
