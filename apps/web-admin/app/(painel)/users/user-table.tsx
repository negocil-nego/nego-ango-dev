import type { User } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import { Avatar } from "../_ui/avatar";
import { DataTable } from "../_ui/data-table";
import type { Column } from "../_ui/data-table";
import { AccessControls, AccessState } from "./access-controls";
import type { Access } from "./use-access";

const columns: Column<User>[] = [
  {
    header: "Utilizador",
    cell: ({ name, email }) => (
      <span className="flex items-center gap-3">
        <Avatar name={name} />
        <span>
          <span className="block font-medium">{name}</span>
          <span className="block text-xs text-muted">{email}</span>
        </span>
      </span>
    ),
  },
  { header: "Telefone", cell: ({ phone }) => phone ?? <span className="text-muted">Sem telefone</span> },
  { header: "Conta criada em", cell: ({ createdAt }) => formatDate(createdAt) },
  { header: "Conta", cell: ({ active }) => <AccessState active={active} /> },
];

export function UserTable({ users, access }: { users: User[]; access: Access }) {
  const controls: Column<User> = {
    header: "Cargo e acesso",
    cell: (user) => <AccessControls user={user} access={access} />,
  };
  return (
    <DataTable label="Utilizadores" columns={[...columns, controls]} rows={users} rowKey={({ id }) => id} />
  );
}
