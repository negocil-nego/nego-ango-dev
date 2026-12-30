import type { TextStyle, ViewStyle } from 'react-native';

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
  /** Cabeçalho do bottom sheet. */
  inverseSurface: string;
  /** Texto do cabeçalho. */
  onInverseSurface: string;
  error: string;
}

/** Estilos juntos aos de cada componente. São os do React Native, por isso aceitam tudo. */
export interface NegoAngoComponents {
  /** Cabeçalho do bottom sheet. */
  appBar?: ViewStyle;
  /** Serviços e opções. */
  card?: ViewStyle;
  /** Botão "Enviar". */
  filledButton?: { container?: ViewStyle; text?: TextStyle };
  /** Botões "Tentar novamente" e "Fazer outro pedido". */
  outlinedButton?: { container?: ViewStyle; text?: TextStyle };
  /** Campos dos formulários e a pesquisa. */
  input?: TextStyle;
  /** Título de cada tela. */
  title?: TextStyle;
}

export interface NegoAngoTheme {
  brightness: 'light' | 'dark';
  colors: NegoAngoColors;
  components: NegoAngoComponents;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeProps {
  /** Tema do modo claro. Crie um com o `createTheme`. */
  theme?: NegoAngoTheme;
  /** Tema do modo escuro. */
  darkTheme?: NegoAngoTheme;
  /** Claro por omissão. Com `system`, segue o telemóvel. */
  themeMode?: ThemeMode;
}
