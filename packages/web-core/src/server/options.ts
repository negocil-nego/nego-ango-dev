/**
 * O browser nunca vê o token. Fica num cookie httpOnly, e é o servidor do Next.js que o
 * junta aos pedidos para o backend.
 */
export interface SessionOptions {
  /** Diferente em cada aplicação, porque em localhost os cookies não separam as portas. */
  cookieName: string;
  /** Só deixa entrar quem tem este perfil. */
  requiredRole?: "ADMIN";
  /** Primeiros segmentos do caminho que esta aplicação pode chamar. */
  allowedPrefixes: string[];
}
