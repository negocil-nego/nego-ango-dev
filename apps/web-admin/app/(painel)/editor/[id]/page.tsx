import { CurrentFlowEditor } from "@nego-ango/flow-editor";
import { Loading } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function FlowPage() {
  return (
    <Suspense fallback={<Loading />}>
      <CurrentFlowEditor />
    </Suspense>
  );
}
