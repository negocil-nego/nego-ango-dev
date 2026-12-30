import type { Service } from "@nego-ango/web-core";
import { ServiceBadges } from "@nego-ango/web-core";
import { LogoBox } from "../_ui/logo-box";
import { ServiceName, SuspendButton } from "./service-actions";
import type { ServiceActionsProps } from "./service-actions";

export function ServiceCard({ service, actions }: { service: Service; actions: ServiceActionsProps }) {
  return (
    <li className="relative flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-accent hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <LogoBox logo={service.logo} />
        <ServiceBadges service={service} />
      </div>
      <div>
        <ServiceName
          service={service}
          className="font-semibold after:absolute after:inset-0 after:rounded-2xl"
        />
        <p className="text-xs text-muted">{service.ownerName ?? "Da plataforma"}</p>
      </div>
      <div className="mt-auto flex min-h-8 items-center justify-between gap-2 border-t border-line pt-3">
        <span className="text-xs text-muted">
          {service.forms.length} {service.forms.length === 1 ? "formulário" : "formulários"}
        </span>
        <SuspendButton service={service} {...actions} />
      </div>
    </li>
  );
}
