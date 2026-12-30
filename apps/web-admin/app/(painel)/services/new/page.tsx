import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";
import { ServiceScreen } from "../service-screen";

export default function ServicePage() {
  return (
    <PageBody>
      <Suspense fallback={<Loading />}>
        <ServiceScreen />
      </Suspense>
    </PageBody>
  );
}
