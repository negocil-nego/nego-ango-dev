"use client";

import type { FormDefinition, Service } from "@nego-ango/web-core";
import { Button, Panel, ServiceLogo, formatDate } from "@nego-ango/web-core";

const typeLabels = { text: "texto", number: "número", amount: "valor", select: "lista" };

interface ReviewCardProps {
  service: Service;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
}

/** Um serviço à espera de resposta, com os formulários que pede. */
export function ReviewCard({ service, busy, onApprove, onReject }: ReviewCardProps) {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        {service.logo && (
          <span className="flex h-12 w-20 items-center justify-center rounded bg-white p-1">
            <ServiceLogo logo={service.logo} className="max-h-full max-w-full" />
          </span>
        )}
        <div className="mr-auto">
          <h2 className="font-semibold">{service.name}</h2>
          <p className="text-sm text-muted">
            {service.groupName}, por {service.ownerName}
            {service.submittedAt && `, em ${formatDate(service.submittedAt)}`}
            {service.published && ". Altera um serviço já aprovado."}
          </p>
        </div>
        <Button variant="primary" disabled={busy} onClick={onApprove}>
          Aprovar
        </Button>
        <Button variant="danger" onClick={onReject}>
          Rejeitar
        </Button>
      </div>
      <ReviewForms forms={service.forms} />
    </Panel>
  );
}

function ReviewForms({ forms }: { forms: FormDefinition[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {forms.map((form) => (
        <div key={form.id} className="rounded-md bg-paper p-3 text-sm">
          <p className="mb-1 font-medium">{form.name}</p>
          <ul>
            {form.fields.map((field) => (
              <li key={field.id}>
                {field.name}{" "}
                <span className="text-muted">
                  ({typeLabels[field.type]}
                  {!field.required && ", opcional"})
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
