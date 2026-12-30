"use client";

import { useState } from "react";
import type { PublisherProfile } from "@nego-ango/web-core";
import { Dialog, IconButton, useApi } from "@nego-ango/web-core";
import { ProfileForm } from "./ProfileForm";

/**
 * Antes da primeira publicação pede os dados de quem publica. Volta a pedi-los se tiverem sido
 * recusados. O backend confirma a mesma regra.
 */
export function usePublishGate(publish: () => void) {
  const { data: profile, mutate } = useApi<PublisherProfile | null>("/client/profile");
  const [asking, setAsking] = useState(false);

  function requestPublish() {
    if (profile === null || profile?.status === "REJECTED") setAsking(true);
    else publish();
  }

  const dialog = asking && (
    <Dialog
      title="Quem está a publicar?"
      onClose={() => setAsking(false)}
      actions={<IconButton icon="close" label="Fechar" onClick={() => setAsking(false)} />}
    >
      <ProfileForm
        profile={profile ?? null}
        submitLabel="Enviar e publicar"
        onSaved={(saved) => {
          void mutate(saved, { revalidate: false });
          setAsking(false);
          publish();
        }}
      />
    </Dialog>
  );
  return { requestPublish, dialog };
}
