"use client";

import type { PublisherProfile, ReviewStatus, ServiceContract } from "@nego-ango/web-core";
import { DocumentLink, PageHeader } from "@nego-ango/web-core";
import { useState } from "react";
import { ReviewList } from "./review-list";
import { Tabs } from "../_ui/tabs";

const lists = [
  { value: "contracts", label: "Contratos" },
  { value: "profiles", label: "Pessoas e empresas" },
] as const;

const statuses: { value: ReviewStatus; label: string }[] = [
  { value: "IN_REVIEW", label: "Em análise" },
  { value: "APPROVED", label: "Aprovados" },
  { value: "REJECTED", label: "Recusados" },
];

/** O que os utilizadores enviaram: os contratos com as empresas e a identificação de quem publica. */
export function Documents() {
  const [list, setList] = useState<(typeof lists)[number]["value"]>("contracts");
  const [status, setStatus] = useState<ReviewStatus>("IN_REVIEW");
  return (
    <>
      <PageHeader
        title="Documentos"
        description="Um serviço só sai do modo de teste com o contrato aprovado, que vale em todos os projectos do utilizador, e com o projecto aprovado."
      />
      <div className="mb-4 flex flex-wrap justify-between gap-2">
        <Tabs label="Tipo" options={lists} value={list} onChange={setList} />
        <Tabs label="Estado" options={statuses} value={status} onChange={setStatus} />
      </div>
      {list === "contracts" ? (
        <ReviewList<ServiceContract>
          key={`contracts-${status}`}
          path="/admin/contracts"
          status={status}
          title={({ serviceName }) => serviceName}
          subtitle={({ ownerName, ownerEmail }) => `${ownerName}, ${ownerEmail}`}
          documents={({ document }) => <DocumentLink document={document} />}
        />
      ) : (
        <ReviewList<PublisherProfile>
          key={`profiles-${status}`}
          path="/admin/profiles"
          status={status}
          title={({ name, kind }) => `${name} (${kind === "COMPANY" ? "empresa" : "pessoa"})`}
          subtitle={({ email, phone, accountEmail }) => `${email}, ${phone}. Conta: ${accountEmail}`}
          documents={({ kind, identityDocument, taxDocument }) => (
            <>
              {kind === "COMPANY" ? "Alvará comercial" : "Bilhete de identidade"}
              <DocumentLink document={identityDocument} />
              {taxDocument && "Conformidade de dívida na AGT"}
              {taxDocument && <DocumentLink document={taxDocument} />}
            </>
          )}
        />
      )}
    </>
  );
}
