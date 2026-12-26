"use client";

import type { ServiceGroup } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  Loading,
  Notice,
  PageHeader,
  Panel,
  TextField,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useAction } from "@/lib/use-action";

export function Groups() {
  const { data: groups, error, mutate } = useApi<ServiceGroup[]>("/admin/groups");
  const action = useAction();

  /** O id vazio cria um grupo novo. */
  async function save(form: HTMLFormElement, id?: string) {
    const data = new FormData(form);
    const body = { name: data.get("name"), position: Number(data.get("position")) };
    const done = await action.run(async () => {
      await api(id ? `/admin/groups/${id}` : "/admin/groups", id ? "PUT" : "POST", body);
      await mutate();
    });
    if (done && !id) form.reset();
  }

  return (
    <>
      <PageHeader title="Grupos" description="Organizam os serviços na paleta do editor." />
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!groups && !error && <Loading />}
      <Panel className="mt-4 flex flex-col gap-4">
        {groups?.map((group) => (
          <GroupForm
            key={`${group.id}:${group.name}:${group.position}`}
            group={group}
            busy={action.busy}
            onSave={(form) => void save(form, group.id)}
            onRemove={() =>
              void action.run(async () => {
                await api(`/admin/groups/${group.id}`, "DELETE");
                await mutate();
              })
            }
          />
        ))}
        <GroupForm
          nextPosition={(groups?.at(-1)?.position ?? 0) + 1}
          busy={action.busy}
          onSave={(form) => void save(form)}
        />
      </Panel>
    </>
  );
}

function GroupForm({
  group,
  nextPosition = 0,
  busy,
  onSave,
  onRemove,
}: {
  group?: ServiceGroup;
  nextPosition?: number;
  busy: boolean;
  onSave: (form: HTMLFormElement) => void;
  onRemove?: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(event.currentTarget);
      }}
      className="flex flex-wrap items-end gap-2"
    >
      <div className="min-w-48 flex-1">
        <TextField
          label={group ? "Nome" : "Novo grupo"}
          name="name"
          required
          maxLength={120}
          defaultValue={group?.name}
        />
      </div>
      <div className="w-20">
        <TextField
          key={group ? group.id : nextPosition}
          label="Ordem"
          name="position"
          type="number"
          required
          defaultValue={group?.position ?? nextPosition}
        />
      </div>
      <Button type="submit" variant={group ? "secondary" : "primary"} disabled={busy}>
        {group ? "Guardar" : "Criar"}
      </Button>
      {onRemove && (
        <span className="flex h-10 items-center">
          <ConfirmButton confirmLabel="Eliminar mesmo?" disabled={busy} onConfirm={onRemove}>
            Eliminar
          </ConfirmButton>
        </span>
      )}
    </form>
  );
}
