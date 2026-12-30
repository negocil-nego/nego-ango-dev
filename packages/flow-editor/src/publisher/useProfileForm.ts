"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { PublisherKind, PublisherProfile } from "@nego-ango/web-core";
import { api, errorMessage, fieldErrorsOf, uploadDocument } from "@nego-ango/web-core";

const MISSING = "Envie este documento.";

/** O que está preenchido nos dados de quem publica, e o envio dos documentos seguido dos dados. */
export function useProfileForm(
  profile: PublisherProfile | null,
  onSaved: (profile: PublisherProfile) => void,
) {
  const [kind, setKind] = useState<PublisherKind>(profile?.kind ?? "PERSON");
  const [business, setBusiness] = useState(profile?.kind === "PERSON" && profile.commercial);
  const [identity, setIdentity] = useState<File | null>(null);
  const [tax, setTax] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState(false);

  const commercial = kind === "COMPANY" || business;
  // O BI de uma pessoa não serve de alvará de uma empresa.
  const currentIdentity = profile?.kind === kind ? profile.identityDocument : null;
  const currentTax = profile?.taxDocument ?? null;

  function chooseKind(next: PublisherKind) {
    setKind(next);
    setIdentity(null);
    setErrors({});
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const missing = {
      ...(!identity && !currentIdentity && { identityDocumentId: MISSING }),
      ...(commercial && !tax && !currentTax && { taxDocumentId: MISSING }),
    };
    setErrors(missing);
    setFailure(undefined);
    if (Object.keys(missing).length > 0) return;

    setBusy(true);
    try {
      const identityDocument = identity ? await uploadDocument(identity) : currentIdentity;
      const taxDocument = commercial && tax ? await uploadDocument(tax) : currentTax;
      const saved = await api<PublisherProfile>("/client/profile", "PUT", {
        kind,
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        commercial,
        identityDocumentId: identityDocument?.id,
        taxDocumentId: commercial ? taxDocument?.id : null,
      });
      setIdentity(null);
      setTax(null);
      onSaved(saved);
    } catch (reason) {
      setErrors(fieldErrorsOf(reason));
      setFailure(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return {
    kind, chooseKind, business, setBusiness, commercial,
    identity: { file: identity, current: currentIdentity, onChange: setIdentity },
    tax: { file: tax, current: currentTax, onChange: setTax },
    errors, failure, busy, save,
  };
}
