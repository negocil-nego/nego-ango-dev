import { ProjectGate } from "@nego-ango/flow-editor";
import { Loading } from "@nego-ango/web-core";
import { Suspense } from "react";
import { ThemeRoot } from "../_site/ThemeRoot";
import { AccountBar } from "./_panel/AccountBar";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeRoot className="site-panel flex min-h-dvh flex-col">
      <Suspense fallback={<Loading />}>
        <ProjectGate basePath="/projects" bar={<AccountBar />}>
          {children}
        </ProjectGate>
      </Suspense>
    </ThemeRoot>
  );
}
