"use client";

import type { CSSProperties } from "react";
import { FlowPanel } from "./components/FlowPanel.js";
import { Screens } from "./screens/Screens.js";
import type { ScreensProps } from "./screens/Screens.js";
import type { ThemeProps } from "./theme/index.js";

export interface FlowViewProps extends ScreensProps, ThemeProps {
  className?: string;
  style?: CSSProperties;
}

/**
 * As telas do fluxo, sem saber de onde vêm os dados. O NegoAngoFlow usa-as com o backend e
 * o editor da plataforma usa-as na pré-visualização.
 */
export function FlowView({
  className,
  style,
  theme,
  darkTheme,
  themeMode,
  ...screens
}: FlowViewProps) {
  return (
    <FlowPanel
      className={className}
      style={style}
      theme={theme}
      darkTheme={darkTheme}
      themeMode={themeMode}
    >
      <Screens {...screens} />
    </FlowPanel>
  );
}
