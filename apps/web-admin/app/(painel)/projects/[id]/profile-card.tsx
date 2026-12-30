"use client";

import type { PublisherProfile } from "@nego-ango/web-core";
import { DocumentLink } from "@nego-ango/web-core";
import { Card } from "../../_ui/card";
import { Facts } from "./facts";
import { ReviewActions } from "./review-actions";
import type { Answerable } from "./use-project-file";

interface ProfileCardProps {
  profile: PublisherProfile | null;
  busy: boolean;
  onApprove: (item: Answerable) => void;
  onReject: (item: Answerable) => void;
}

/** A pessoa ou a empresa que publica, com os documentos que a identificam. */
export function ProfileCard({ profile, ...answers }: ProfileCardProps) {
  if (!profile) {
    return (
      <Card title="Identificação">
        <p className="text-sm text-muted">Este utilizador ainda não enviou os seus dados.</p>
      </Card>
    );
  }
  const company = profile.kind === "COMPANY";
  const item = { path: `/admin/profiles/${profile.id}`, name: `dados de ${profile.name}`, revision: profile.revision };
  return (
    <Card
      title="Identificação"
      aside={<ReviewActions item={item} status={profile.status} {...answers} />}
    >
      <Facts
        items={[
          [company ? "Empresa" : "Pessoa", profile.name],
          ["Telefone", profile.phone],
          ["Email", profile.email],
          [company ? "Alvará comercial" : "Bilhete de identidade", <DocumentLink key="id" document={profile.identityDocument} />],
          [
            "Conformidade de dívida na AGT",
            profile.taxDocument && <DocumentLink key="agt" document={profile.taxDocument} />,
          ],
        ]}
      />
      {profile.rejectionReason && (
        <p className="mt-4 text-sm text-danger">Motivo: {profile.rejectionReason}</p>
      )}
    </Card>
  );
}
