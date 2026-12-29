"use client";

import type { DemoService } from "../catalog-data";
import { Logo } from "../Logo";

const controlClass =
  "h-10 rounded-lg border border-line bg-transparent px-3 text-sm font-normal";

/**
 * Segunda tela do telemóvel: uma versão curta do formulário que está no seeder do serviço. Não
 * envia nada.
 */
export function PhoneForm({ service, onSend }: { service: DemoService; onSend: () => void }) {
  const fields = service.options ? ["Referência"] : ["Entidade", "Referência", "Valor"];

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
          <p className="text-xs text-muted">Pagamento por referência</p>
        </div>
      </div>
      {service.options && (
        <label className="flex flex-col gap-1.5 text-xs font-medium">
          Serviços
          <select className={controlClass}>
            {service.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      )}
      {fields.map((field) => (
        <label key={field} className="flex flex-col gap-1.5 text-xs font-medium">
          {field}
          <input autoComplete="off" className={controlClass} />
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
