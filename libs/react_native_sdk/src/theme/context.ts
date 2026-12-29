import { createContext, useContext } from 'react';
import { lightTheme } from './createTheme';
import type { NegoAngoTheme } from './types';

export const ThemeContext = createContext(lightTheme);

export function useTheme(): NegoAngoTheme {
  return useContext(ThemeContext);
}
