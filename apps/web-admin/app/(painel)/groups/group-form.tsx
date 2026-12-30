"use client";

import type { ServiceGroup } from "@nego-ango/web-core";
import { Button, ConfirmButton, TextField } from "@nego-ango/web-core";

/** Uma linha para criar um grupo, ou para alterar um que já existe. */
export function GroupForm({
  group,
  nextPosition = 0,
  busy,
  readOnly = false,
  onSave,
  onRemove,
}: {
  group?: ServiceGroup;
  nextPosition?: number;
  busy: boolean;
  readOnly?: boolean;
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
          disabled={readOnly}
          defaultValue={group?.name}
        />
      </div>
      <div className="w-20">
        <TextField
          key={group ? group.id : nextPosition}
          label="Ordem"
          name="position"
          type="number"
          disabled={readOnly}
          required
          defaultValue={group?.position ?? nextPosition}
        />
      </div>
      {!readOnly && (
        <Button type="submit" variant={group ? "secondary" : "primary"} disabled={busy}>
          {group ? "Guardar" : "Criar"}
        </Button>
      )}
      {onRemove && !readOnly && (
        <span className="flex h-10 items-center">
          <ConfirmButton confirmLabel="Eliminar mesmo?" disabled={busy} onConfirm={onRemove}>
            Eliminar
          </ConfirmButton>
        </span>
      )}
    </form>
  );
}
