import { ProjectNav } from "@nego-ango/flow-editor";
import { Loading } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <ProjectNav basePath="/projectos" />
      {children}
    </Suspense>
  );
}
