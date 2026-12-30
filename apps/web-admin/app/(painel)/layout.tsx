import { Loading } from "@nego-ango/web-core";
import { Suspense } from "react";
import { AdminShell } from "./_shell/admin-shell";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
