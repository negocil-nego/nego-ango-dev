import { createContext, useContext } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';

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
  /** Campos dos formulários. */
  input?: TextStyle;
  /** Título de cada tela. */
  title?: TextStyle;
}

export const lightColors: NegoAngoColors = {
  primary: '#F5C400',
  onPrimary: '#141518',
  secondary: '#C48800',
  surface: '#FFFFFF',
  surfaceContainer: '#F3F5F9',
  onSurface: '#141518',
  onSurfaceVariant: '#565D69',
  outlineVariant: '#D9DEE7',
  inverseSurface: '#141518',
  onInverseSurface: '#FFFFFF',
  error: '#B91C1C',
};

export const darkColors: NegoAngoColors = {
  primary: '#F5C400',
  onPrimary: '#141518',
  secondary: '#F5C400',
  surface: '#0E0F12',
  surfaceContainer: '#1B1D22',
  onSurface: '#F8F9FB',
  onSurfaceVariant: '#A7ABB3',
  outlineVariant: '#33373F',
  inverseSurface: '#23262C',
  onInverseSurface: '#FFFFFF',
  error: '#FF9C8F',
};

export interface NegoAngoTheme {
  brightness: 'light' | 'dark';
  colors: NegoAngoColors;
  components: NegoAngoComponents;
}

export type ThemeMode = 'light' | 'dark' | 'system';

/** Cria um tema. As cores que não indicar vêm do tema claro, ou do escuro com `brightness: 'dark'`. */
export function createTheme({
  brightness = 'light',
  colors,
  components = {},
}: {
  brightness?: NegoAngoTheme['brightness'];
  colors?: Partial<NegoAngoColors>;
  components?: NegoAngoComponents;
} = {}): NegoAngoTheme {
  const base = brightness === 'dark' ? darkColors : lightColors;
  return { brightness, colors: { ...base, ...colors }, components };
}

export const lightTheme = createTheme();
export const darkTheme = createTheme({ brightness: 'dark' });

export const ThemeContext = createContext(lightTheme);

export function useTheme(): NegoAngoTheme {
  return useContext(ThemeContext);
}
