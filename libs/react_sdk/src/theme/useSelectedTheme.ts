import { useSyncExternalStore } from "react";
import { darkTheme, lightTheme } from "./createTheme.js";
import type { NegoAngoTheme, ThemeProps } from "./types.js";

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
