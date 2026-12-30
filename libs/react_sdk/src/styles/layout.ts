import type { CSSProperties } from "react";
import type { NegoAngoTheme } from "../theme/index.js";
import { outline } from "./shared.js";

type LayoutStyle =
  | "root"
  | "heading"
  | "title"
  | "subtitle"
  | "group"
  | "groupName"
  | "serviceName"
  | "empty"
  | "grid"
  | "message"
  | "symbol"
  | "brand";

/** Painel, títulos, grupos e mensagens. */
export function layoutStyles({
  brightness,
  colors,
  components,
}: NegoAngoTheme): Record<LayoutStyle, CSSProperties> {
  return {
    root: {
      font: "inherit",
      boxSizing: "border-box",
      padding: "clamp(20px, 5%, 32px)",
      border: outline(colors),
      borderRadius: 24,
      background: colors.surface,
      color: colors.onSurface,
      colorScheme: brightness,
      ...components.panel,
    },
    heading: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
    title: {
      margin: 0,
      fontSize: "1.375em",
      fontWeight: 600,
      lineHeight: 1.25,
      ...components.title,
    },
    subtitle: { margin: "4px 0 0", color: colors.onSurfaceVariant },
    group: { marginTop: 24 },
    groupName: {
      margin: "0 0 12px",
      fontSize: "1em",
      fontWeight: 400,
      color: colors.onSurfaceVariant,
    },
    // Uma só linha; um nome longo acaba em reticências.
    serviceName: {
      width: "100%",
      overflow: "hidden",
      fontWeight: 500,
      textAlign: "center",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    empty: { margin: "32px 0 0", textAlign: "center", color: colors.onSurfaceVariant },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 140px), 1fr))",
      gap: 12,
    },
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
    brand: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      margin: "28px 0 0",
      fontSize: "0.8125em",
      fontWeight: 600,
      color: colors.onSurfaceVariant,
    },
  };
}
