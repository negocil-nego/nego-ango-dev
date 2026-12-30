"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { ServiceContract } from "@nego-ango/web-core";
import { Button, Dialog, FileField, IconButton, Notice, api, uploadDocument } from "@nego-ango/web-core";
import { useAction } from "../sdk/useAction";
import { ReviewNotice } from "./ReviewNotice";

interface ContractDialogProps {
  service: { id: string; name: string };
  contract?: ServiceContract;
  onSent: () => void;
  onClose: () => void;
}

/** Pede o documento em que a empresa do serviço autoriza este utilizador. */
export function ContractDialog({ service, contract, onSent, onClose }: ContractDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const { busy, failure, run } = useAction();

  function send(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    void run(async () => {
      const { id } = await uploadDocument(file);
      await api(`/client/contracts/${service.id}`, "PUT", { documentId: id });
      onSent();
      onClose();
    });
  }

  return (
    <Dialog
      title={`Contrato com ${service.name}`}
      onClose={onClose}
      actions={<IconButton icon="close" label="Fechar" onClick={onClose} />}
    >
      <form onSubmit={send} className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Envie o documento em que a empresa responsável por {service.name} o autoriza a usar este
          serviço. Até ser aprovado, o serviço fica em modo de teste: aparece na aplicação, mas não
          deixa concluir a operação.
        </p>
        {contract && (
          <ReviewNotice review={contract} approved="Contrato aprovado. O serviço está activo." />
        )}
        <FileField
          label="Documento do contrato"
          file={file}
          current={contract?.document}
          disabled={busy}
          onChange={setFile}
        />
        {file && contract?.status === "APPROVED" && (
          <Notice tone="warn">
            Se enviar outro documento, o serviço volta ao modo de teste até nova aprovação.
          </Notice>
        )}
        {failure && <Notice>{failure}</Notice>}
        <Button type="submit" variant="primary" className="self-end" disabled={!file || busy}>
          {busy ? "A enviar…" : "Enviar documento"}
        </Button>
      </form>
    </Dialog>
  );
}
