import { Icon } from "@nego-ango/web-core";
import Link from "next/link";

interface StatCardProps {
  label: string;
  value: number;
  note?: string;
  /** Vazio quando a pessoa não pode abrir a página. */
  href?: string;
  /** Com a cor principal. */
  strong: boolean;
}

/** Um total da página inicial. */
export function StatCard({ label, value, note, href, strong }: StatCardProps) {
  const className = `group flex h-full min-h-40 flex-col justify-between rounded-3xl border p-5 sm:p-6 ${strong ? "border-transparent bg-accent text-accent-ink" : "border-line bg-surface"}`;
  const content = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="pt-1.5 text-sm font-medium">{label}</span>
        {href && (
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full transition group-hover:rotate-45 ${strong ? "bg-white text-[#141518]" : "bg-ink text-surface"}`}
          >
            <Icon name="arrow-out" />
          </span>
        )}
      </span>
      <span className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-4xl font-semibold tracking-tight sm:text-5xl">{value.toLocaleString("pt-AO")}</span>
        {note && <span className="text-sm">{note}</span>}
      </span>
    </>
  );
  if (!href) return <div className={className}>{content}</div>;
  return (
    <Link href={href} className={`${className} transition hover:shadow-md`}>
      {content}
    </Link>
  );
}
