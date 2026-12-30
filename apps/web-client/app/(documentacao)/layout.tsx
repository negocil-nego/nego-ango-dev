import { SiteShell } from "../_site/SiteShell";
import { DocSidebar } from "./_docs/DocNav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <div className="mx-auto flex max-w-6xl gap-14 px-4 sm:px-6">
        <DocSidebar />
        <main className="min-w-0 max-w-3xl flex-1 pb-24 pt-10 sm:pt-14">{children}</main>
      </div>
    </SiteShell>
  );
}
