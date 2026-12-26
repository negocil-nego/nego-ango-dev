import { createContext, useContext, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";

/** Os nomes são os do ColorScheme do Flutter, para os três SDKs se configurarem da mesma forma. */
export interface NegoAngoColors {
  /** Botão principal. */
  primary: string;
  /** Texto por cima do primary. */
  onPrimary: string;
  /** Contorno do que está escolhido e ícones. */
  secondary: string;
  /** Fundo das telas. */
  surface: string;
  /** Fundo dos cartões. */
  surfaceContainer: string;
  /** Texto principal. */
  onSurface: string;
  /** Explicações e ajudas. */
  onSurfaceVariant: string;
  /** Contorno dos cartões e dos campos. */
  outlineVariant: string;
  error: string;
}

/** Estilos juntos aos de cada componente. São CSS normal, por isso aceitam tudo. */
export interface NegoAngoComponents {
  /** O painel onde as telas aparecem. */
  panel?: CSSProperties;
  /** Serviços e tipos de pedido. */
  card?: CSSProperties;
  /** Botão "Enviar". */
  filledButton?: CSSProperties;
  /** Botões "Tentar novamente" e "Fazer outro pedido". */
  outlinedButton?: CSSProperties;
  /** Campos dos formulários. */
  input?: CSSProperties;
  /** Título de cada tela. */
  title?: CSSProperties;
}

export const lightColors: NegoAngoColors = {
  primary: "#F5C400",
  onPrimary: "#141518",
  secondary: "#C48800",
  surface: "#FFFFFF",
  surfaceContainer: "#F3F5F9",
  onSurface: "#141518",
  onSurfaceVariant: "#565D69",
  outlineVariant: "#D9DEE7",
  error: "#B91C1C",
};

export const darkColors: NegoAngoColors = {
  primary: "#F5C400",
  onPrimary: "#141518",
  secondary: "#F5C400",
  surface: "#0E0F12",
  surfaceContainer: "#1B1D22",
  onSurface: "#F8F9FB",
  onSurfaceVariant: "#A7ABB3",
  outlineVariant: "#33373F",
  error: "#FF9C8F",
};

export interface NegoAngoTheme {
  brightness: "light" | "dark";
  colors: NegoAngoColors;
  components: NegoAngoComponents;
}

export type ThemeMode = "light" | "dark" | "system";

/** Cria um tema. As cores que não indicar vêm do tema claro, ou do escuro com `brightness: 'dark'`. */
export function createTheme({
  brightness = "light",
  colors,
  components = {},
}: {
  brightness?: NegoAngoTheme["brightness"];
  colors?: Partial<NegoAngoColors>;
  components?: NegoAngoComponents;
} = {}): NegoAngoTheme {
  const base = brightness === "dark" ? darkColors : lightColors;
  return { brightness, colors: { ...base, ...colors }, components };
}

export const lightTheme = createTheme();
export const darkTheme = createTheme({ brightness: "dark" });

export interface ThemeProps {
  /** Tema do modo claro. */
  theme?: NegoAngoTheme;
  /** Tema do modo escuro. */
  darkTheme?: NegoAngoTheme;
  /** Claro por omissão. Com "system", segue o computador ou o telemóvel. */
  themeMode?: ThemeMode;
}

const darkQuery = "(prefers-color-scheme: dark)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(darkQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const never = () => () => {};

/** Escolhe um dos dois temas, conforme o modo. */
export function useSelectedTheme({
  theme = lightTheme,
  darkTheme: dark = darkTheme,
  themeMode = "light",
}: ThemeProps): NegoAngoTheme {
  const followsSystem = themeMode === "system";
  const systemIsDark = useSyncExternalStore(
    followsSystem ? subscribe : never,
    () => followsSystem && window.matchMedia(darkQuery).matches,
    () => false,
  );
  return themeMode === "dark" || systemIsDark ? dark : theme;
}

export const ThemeContext = createContext(lightTheme);

export function useTheme(): NegoAngoTheme {
  return useContext(ThemeContext);
}
