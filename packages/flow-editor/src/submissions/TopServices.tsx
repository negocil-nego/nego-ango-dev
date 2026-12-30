import type { SubmissionSummary } from "@nego-ango/web-core";
import { ServiceTile } from "./ServiceTile";
import { SummaryCard } from "./SummaryCard";

const SHOWN = 5;

/** Os serviços com mais submissões. A barra mais comprida é a do primeiro. */
export function TopServices({ summary }: { summary: SubmissionSummary }) {
  const top = summary.services.slice(0, SHOWN);
  const highest = top[0]?.submissions ?? 1;
  return (
    <SummaryCard title="Serviços mais utilizados">
      {top.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          Aparecem aqui depois da primeira submissão.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {top.map(({ id, name, logo, submissions }) => (
            <li key={id} className="flex items-center gap-3">
              <ServiceTile logo={logo} />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate" title={name}>
                    {name}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {submissions.toLocaleString("pt-AO")}
                  </span>
                </p>
                <div aria-hidden className="mt-1.5 h-2 rounded-full bg-paper">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(submissions / highest) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </SummaryCard>
  );
}
