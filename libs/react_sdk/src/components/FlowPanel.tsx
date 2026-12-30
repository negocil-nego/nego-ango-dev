import type { CSSProperties, ReactNode } from "react";
import { useStyles } from "../styles/index.js";
import { ThemeContext, useSelectedTheme } from "../theme/index.js";
import type { ThemeProps } from "../theme/index.js";
import { Brand } from "./Brand.js";

interface FlowPanelProps extends ThemeProps {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** O painel onde as telas aparecem. Dá o tema a tudo o que tem dentro. */
export function FlowPanel({ className, style, children, ...themes }: FlowPanelProps) {
  const theme = useSelectedTheme(themes);
  return (
    <ThemeContext.Provider value={theme}>
      <Panel className={className} style={style}>
        {children}
      </Panel>
    </ThemeContext.Provider>
  );
}

function Panel({ className, style, children }: Omit<FlowPanelProps, keyof ThemeProps>) {
  const styles = useStyles();
  return (
    <div className={className} style={{ ...styles.root, ...style }}>
      {children}
      <Brand />
    </div>
  );
}
