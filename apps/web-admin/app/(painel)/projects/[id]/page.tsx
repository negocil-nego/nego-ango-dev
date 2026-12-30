import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";
import { ProjectDetail } from "./project-detail";

export default function ProjectPage() {
  return (
    <PageBody wide>
      <Suspense fallback={<Loading />}>
        <ProjectDetail />
      </Suspense>
    </PageBody>
  );
}
