import { createContext, useContext } from 'react';

/** Cores das telas. Mude as que quiser para combinar com a sua aplicação. */
export interface NegoAngoTheme {
  /** Cabeçalho e botão principal. */
  header: string;
  /** Contorno do que está escolhido e botões secundários. */
  accent: string;
  surface: string;
  card: string;
  text: string;
  muted: string;
  error: string;
}

export const defaultTheme: NegoAngoTheme = {
  header: '#00275C',
  accent: '#C47A00',
  surface: '#FFFFFF',
  card: '#F1F6F7',
  text: '#111827',
  muted: '#5B6572',
  error: '#B91C1C',
};

export const ThemeContext = createContext(defaultTheme);

export function useTheme(): NegoAngoTheme {
  return useContext(ThemeContext);
}
