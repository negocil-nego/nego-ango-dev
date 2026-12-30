import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from './createTheme';
import type { NegoAngoTheme, ThemeProps } from './types';

/** Escolhe um dos dois temas, conforme o modo. */
export function useSelectedTheme({
  theme = lightTheme,
  darkTheme: dark = darkTheme,
  themeMode = 'light',
}: ThemeProps): NegoAngoTheme {
  const systemIsDark = useColorScheme() === 'dark';
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemIsDark);
  return isDark ? dark : theme;
}
