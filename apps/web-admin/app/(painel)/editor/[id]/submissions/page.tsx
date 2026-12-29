import { Submissions } from "@nego-ango/flow-editor";
import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function SubmissionsPage() {
  return (
    <PageBody>
      <Suspense fallback={<Loading />}>
        <Submissions />
      </Suspense>
    </PageBody>
  );
}
