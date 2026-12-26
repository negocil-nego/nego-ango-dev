import { Credentials } from "@nego-ango/flow-editor";
import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function CredentialsPage() {
  return (
    <PageBody>
      <Suspense fallback={<Loading />}>
        <Credentials />
      </Suspense>
    </PageBody>
  );
}
