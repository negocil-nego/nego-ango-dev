import { darkColors, lightColors } from './colors';
import type {
  NegoAngoColors,
  NegoAngoComponents,
  NegoAngoTheme,
} from './types';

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
