"use client";

import type { ServiceGroup } from "@nego-ango/web-core";
import { Loading, Notice, PageHeader, Panel, api, errorMessage, useApi } from "@nego-ango/web-core";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { GroupForm } from "./group-form";

export function Groups() {
  const { data: groups, error, mutate } = useApi<ServiceGroup[]>("/admin/groups");
  const canManage = usePermissions().can("GROUPS_MANAGE");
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
            readOnly={!canManage}
            onSave={(form) => void save(form, group.id)}
            onRemove={() =>
              void action.run(async () => {
                await api(`/admin/groups/${group.id}`, "DELETE");
                await mutate();
              })
            }
          />
        ))}
        {canManage && (
          <GroupForm
            nextPosition={(groups?.at(-1)?.position ?? 0) + 1}
            busy={action.busy}
            onSave={(form) => void save(form)}
          />
        )}
      </Panel>
    </>
  );
}
