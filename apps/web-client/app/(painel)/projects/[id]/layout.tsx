import { Loading } from "@nego-ango/web-core";
import { Suspense } from "react";

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}
