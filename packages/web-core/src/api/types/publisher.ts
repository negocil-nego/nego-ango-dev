export type ReviewStatus = "IN_REVIEW" | "APPROVED" | "REJECTED";

/** Um ficheiro enviado. O `url` só abre com a sessão do dono ou de um administrador. */
export interface StoredDocument {
  id: string;
  name: string;
  contentType: string;
  size: number;
  url: string;
}

interface Reviewed {
  id: string;
  status: ReviewStatus;
  /** Conta os envios. O administrador responde à revisão que viu. */
  revision: number;
  rejectionReason: string | null;
  submittedAt: string;
}

export type PublisherKind = "PERSON" | "COMPANY";

/** Os dados de quem publica. */
export interface PublisherProfile extends Reviewed {
  accountEmail: string;
  kind: PublisherKind;
  name: string;
  email: string;
  phone: string;
  commercial: boolean;
  /** O BI de uma pessoa ou o alvará comercial de uma empresa. */
  identityDocument: StoredDocument;
  /** A conformidade de dívida na AGT. */
  taxDocument: StoredDocument | null;
}

/** A autorização da empresa de um serviço. Sem uma aprovada, o serviço fica em modo de teste. */
export interface ServiceContract extends Reviewed {
  serviceId: string;
  serviceName: string;
  ownerName: string;
  ownerEmail: string;
  document: StoredDocument;
}
