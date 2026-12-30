import { useMemo } from "react";
import { useTheme } from "../theme/index.js";
import { buttonStyles } from "./buttons.js";
import { fieldStyles } from "./fields.js";
import { layoutStyles } from "./layout.js";

/** Junta as medidas, as cores do tema e o que cada componente do tema acrescentar. */
export function useStyles() {
  const theme = useTheme();
  return useMemo(
    () => ({ ...layoutStyles(theme), ...buttonStyles(theme), ...fieldStyles(theme) }),
    [theme],
  );
}
