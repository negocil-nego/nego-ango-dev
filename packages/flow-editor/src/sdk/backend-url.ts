/** O endereço do backend, para o browser: a pré-visualização e o `baseUrl` dos SDKs. */
export const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080").replace(
  /\/+$/,
  "",
);
