import type { CSSProperties } from "react";

const accent = "var(--nego-ango-accent, #1d4ed8)";
const border = "1px solid var(--nego-ango-border, #c4c9d4)";
const radius = "var(--nego-ango-radius, 8px)";

const button: CSSProperties = {
  font: "inherit",
  padding: "10px 16px",
  borderRadius: radius,
  cursor: "pointer",
};

type StyleName =
  | "root" | "header" | "title" | "grid" | "card" | "logo"
  | "field" | "input" | "help" | "error" | "primary" | "secondary";

/** Cores e cantos ajustam-se com as variáveis CSS --nego-ango-*. */
export const styles: Record<StyleName, CSSProperties> = {
  root: { font: "inherit", color: "inherit" },
  header: { display: "flex", alignItems: "center", gap: 12, marginBottom: 16 },
  title: { margin: "12px 0", fontSize: "1.1em" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: 12,
  },
  card: {
    ...button,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    border,
    background: "transparent",
    color: "inherit",
  },
  logo: { height: 40, maxWidth: "100%", objectFit: "contain" },
  field: { display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 },
  input: {
    font: "inherit",
    padding: "10px 12px",
    border,
    borderRadius: radius,
    background: "transparent",
    color: "inherit",
  },
  help: { opacity: 0.75 },
  error: { color: "var(--nego-ango-error, #b91c1c)" },
  primary: { ...button, border: 0, background: accent, color: "#fff" },
  secondary: { ...button, border, background: "transparent", color: "inherit" },
};
