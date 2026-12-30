"use client";

import type { PublisherProfile } from "@nego-ango/web-core";
import { Loading, Notice, PageHeader, errorMessage, useApi } from "@nego-ango/web-core";
import { ProfileForm } from "./ProfileForm";

/** Página onde se vêem e corrigem os dados de quem publica. */
export function Profile() {
  const { data: profile, error, mutate } = useApi<PublisherProfile | null>("/client/profile");
  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (profile === undefined) return <Loading />;
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        title="Os meus dados"
        description="Pedidos a quem publica. Só o utilizador e a administração abrem os documentos."
      />
      <ProfileForm
        key={profile?.revision ?? 0}
        profile={profile}
        submitLabel="Enviar"
        onSaved={(saved) => void mutate(saved, { revalidate: false })}
      />
    </div>
  );
}
