"use client";

import type { PublisherProfile } from "@nego-ango/web-core";
import { Button, FileField, Notice, TextField } from "@nego-ango/web-core";
import { KindChoice } from "./KindChoice";
import { ReviewNotice } from "./ReviewNotice";
import { useProfileForm } from "./useProfileForm";

interface ProfileFormProps {
  profile: PublisherProfile | null;
  submitLabel: string;
  onSaved: (profile: PublisherProfile) => void;
}

/** Os dados de quem publica, com os documentos que se pedem a uma pessoa ou a uma empresa. */
export function ProfileForm({ profile, submitLabel, onSaved }: ProfileFormProps) {
  const form = useProfileForm(profile, onSaved);
  const { kind, errors, busy } = form;
  const company = kind === "COMPANY";

  return (
    <form onSubmit={(event) => void form.save(event)} className="flex flex-col gap-4">
      {profile && <ReviewNotice review={profile} approved="Os seus dados foram aprovados." />}
      <KindChoice value={kind} onChange={form.chooseKind} />
      <TextField
        label={company ? "Nome da empresa" : "Nome completo"}
        name="name"
        required
        maxLength={120}
        defaultValue={profile?.name}
        error={errors.name}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        required
        maxLength={200}
        defaultValue={profile?.email}
        error={errors.email}
      />
      <TextField
        label="Telefone"
        name="phone"
        type="tel"
        required
        placeholder="923 000 000"
        defaultValue={profile?.phone}
        error={errors.phone}
      />
      <FileField
        label={company ? "Alvará comercial" : "Bilhete de identidade"}
        disabled={busy}
        error={errors.identityDocumentId}
        {...form.identity}
      />
      {!company && (
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="size-4.5 accent-accent"
            checked={form.business}
            onChange={(event) => form.setBusiness(event.target.checked)}
          />
          Tenho actividade comercial
        </label>
      )}
      {form.commercial && (
        <FileField
          label="Conformidade de dívida na AGT"
          disabled={busy}
          error={errors.taxDocumentId}
          {...form.tax}
        />
      )}
      {form.failure && <Notice>{form.failure}</Notice>}
      <Button type="submit" variant="primary" className="self-end" disabled={busy}>
        {busy ? "A enviar…" : submitLabel}
      </Button>
    </form>
  );
}
