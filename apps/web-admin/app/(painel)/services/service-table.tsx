import type { Service } from "@nego-ango/web-core";
import { ServiceBadges } from "@nego-ango/web-core";
import { DataTable, rowLinkClass } from "../_ui/data-table";
import type { Column } from "../_ui/data-table";
import { LogoBox } from "../_ui/logo-box";
import { ServiceName, SuspendButton } from "./service-actions";
import type { ServiceActionsProps } from "./service-actions";

const columns: Column<Service>[] = [
  {
    header: "Serviço",
    cell: (service) => (
      <span className="flex items-center gap-3">
        <LogoBox small logo={service.logo} />
        <ServiceName service={service} className={rowLinkClass} />
      </span>
    ),
  },
  { header: "Grupo", cell: ({ groupName }) => groupName },
  { header: "Dono", cell: ({ ownerName }) => ownerName ?? "Da plataforma" },
  { header: "Formulários", cell: ({ forms }) => forms.length },
  { header: "Estado", cell: (service) => <ServiceBadges service={service} /> },
];

export function ServiceTable({ services, actions }: { services: Service[]; actions: ServiceActionsProps }) {
  const control: Column<Service> = {
    header: "Acções",
    cell: (service) => <SuspendButton service={service} {...actions} />,
  };
  return (
    <DataTable label="Serviços" columns={[...columns, control]} rows={services} rowKey={({ id }) => id} />
  );
}
