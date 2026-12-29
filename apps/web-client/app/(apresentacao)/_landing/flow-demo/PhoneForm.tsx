"use client";

import { payments } from "../catalog-data";
import type { DemoService } from "../catalog-data";
import { Logo } from "../Logo";

const referenceFields = ["Entidade", "Referência"];
const transferFields = ["IBAN", "Beneficiário", "Valor"];

/** Segunda tela do telemóvel: o formulário do serviço. Não envia nada. */
export function PhoneForm({ service, onSend }: { service: DemoService; onSend: () => void }) {
  const isTransfer = payments.services.includes(service);
  const fields = isTransfer ? transferFields : referenceFields;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-3">
        <Logo service={service} className="h-10 w-14" />
        <div>
          <p className="font-semibold">{service.name}</p>
          <p className="text-xs text-muted">
            {isTransfer ? "Transferência bancária" : "Pagamento por referência"}
          </p>
        </div>
      </div>
      {fields.map((field) => (
        <label key={field} className="flex flex-col gap-1.5 text-xs font-medium">
          {field}
          <input
            autoComplete="off"
            className="h-10 rounded-lg border border-line bg-transparent px-3 text-sm font-normal"
          />
        </label>
      ))}
      <button
        type="submit"
        className="h-11 rounded-lg bg-accent text-sm font-semibold text-accent-ink"
      >
        Enviar
      </button>
      <p className="text-center text-xs text-muted">É um exemplo. Nada é enviado.</p>
    </form>
  );
}
