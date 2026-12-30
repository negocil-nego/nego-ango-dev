import type { User } from "@nego-ango/web-core";
import { Badge, formatDate } from "@nego-ango/web-core";
import { Avatar } from "../../_ui/avatar";
import { Card } from "../../_ui/card";
import { Facts } from "./facts";

export function OwnerCard({ owner }: { owner: User }) {
  return (
    <Card title="Utilizador" aside={!owner.active && <Badge tone="bad">Conta desactivada</Badge>}>
      <div className="mb-4 flex items-center gap-3">
        <Avatar large name={owner.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{owner.name}</p>
          <p className="truncate text-sm text-muted">{owner.email}</p>
        </div>
      </div>
      <Facts
        items={[
          ["Perfil", owner.role === "ADMIN" ? "Administrador" : "Cliente"],
          ["Telefone", owner.phone],
          ["Conta criada em", formatDate(owner.createdAt)],
        ]}
      />
    </Card>
  );
}
