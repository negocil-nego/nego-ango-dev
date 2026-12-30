import type { CSSProperties } from "react";

/** Os nomes são os do ColorScheme do Flutter, para os três SDKs se configurarem da mesma forma. */
export interface NegoAngoColors {
  /** Botão principal. */
  primary: string;
  /** Texto por cima do primary. */
  onPrimary: string;
  /** Contorno do que está escolhido e ícones. */
  secondary: string;
  /** Fundo das telas e dos cartões. */
  surface: string;
  /** Fundo do campo de pesquisa. */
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
  /** Campos dos formulários e a pesquisa. */
  input?: CSSProperties;
  /** Título de cada tela. */
  title?: CSSProperties;
}

export interface NegoAngoTheme {
  brightness: "light" | "dark";
  colors: NegoAngoColors;
  components: NegoAngoComponents;
}

export type ThemeMode = "light" | "dark" | "system";

export interface ThemeProps {
  /** Tema do modo claro. */
  theme?: NegoAngoTheme;
  /** Tema do modo escuro. */
  darkTheme?: NegoAngoTheme;
  /** Claro por omissão. Com "system", segue o computador ou o telemóvel. */
  themeMode?: ThemeMode;
}
