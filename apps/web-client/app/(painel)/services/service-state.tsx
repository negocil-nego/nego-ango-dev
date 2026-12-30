"use client";

import type { Service } from "@nego-ango/web-core";
import { Notice, ServiceBadges } from "@nego-ango/web-core";

/** O estado do serviço e o que falta fazer. */
export function ServiceState({ service }: { service: Service }) {
  return (
    <>
      <ServiceBadges service={service} />
      {service.status === "REJECTED" && (
        <Notice>
          O pedido foi rejeitado: {service.rejectionReason} Corrija e guarde para poder enviar de
          novo.
        </Notice>
      )}
      {service.status === "IN_REVIEW" && (
        <Notice tone="warn">
          O serviço está em análise. Pode voltar a alterá-lo depois da resposta do administrador.
        </Notice>
      )}
    </>
  );
}
