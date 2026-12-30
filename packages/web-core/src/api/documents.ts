"use client";

import { ApiError, api } from "./client";
import type { StoredDocument } from "./types";

/** O mesmo limite do backend. A Vercel recusa pedidos acima de 4,5 MB. */
const MAX_BYTES = 4 * 1024 * 1024;

export const documentTypes = "application/pdf,image/jpeg,image/png";

/** Envia um ficheiro. O id devolvido vai depois no pedido que o usa. */
export async function uploadDocument(file: File): Promise<StoredDocument> {
  if (file.size > MAX_BYTES) throw new ApiError(413, "O ficheiro não pode ter mais de 4 MB.");
  const body = new FormData();
  body.append("file", file);
  return api<StoredDocument>("/client/documents", "POST", body);
}
