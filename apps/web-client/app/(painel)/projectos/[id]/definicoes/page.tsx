import { ProjectSettings } from "@nego-ango/flow-editor";
import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function SettingsPage() {
  return (
    <PageBody>
      <Suspense fallback={<Loading />}>
        <ProjectSettings basePath="/projectos" />
      </Suspense>
    </PageBody>
  );
}
