"use client";

import { Button, Dialog, Notice } from "@nego-ango/web-core";

interface RejectDialogProps {
  name: string;
  busy: boolean;
  error?: string;
  onReject: (reason: string) => void;
  onClose: () => void;
}

/** Pede o motivo da rejeição, que o cliente vai ler. */
export function RejectDialog({ name, busy, error, onReject, onClose }: RejectDialogProps) {
  return (
    <Dialog title={`Rejeitar ${name}`} onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const reason = new FormData(event.currentTarget).get("reason");
          onReject(String(reason ?? ""));
        }}
      >
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Motivo, que o cliente vai ler
          <textarea
            name="reason"
            rows={4}
            required
            maxLength={500}
            className="rounded-md border border-line bg-surface px-3 py-2 font-normal"
          />
        </label>
        {error && <Notice>{error}</Notice>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={busy}>
            Rejeitar
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
