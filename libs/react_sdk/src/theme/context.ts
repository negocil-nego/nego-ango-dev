import { createContext, useContext } from "react";
import { lightTheme } from "./createTheme.js";
import type { NegoAngoTheme } from "./types.js";

export const ThemeContext = createContext(lightTheme);

export function useTheme(): NegoAngoTheme {
  return useContext(ThemeContext);
}
