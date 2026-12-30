import { Loading, PageBody } from "@nego-ango/web-core";
import { Suspense } from "react";
import { RoleScreen } from "../role-screen";

export default function RolePage() {
  return (
    <PageBody>
      <Suspense fallback={<Loading />}>
        <RoleScreen />
      </Suspense>
    </PageBody>
  );
}
