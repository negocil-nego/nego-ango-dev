/** Só tem de ser única, não secreta. O Hermes não traz o crypto.getRandomValues. */
export function createIdempotencyKey(): string {
  const random = () => Math.random().toString(36).slice(2, 12);
  return `${Date.now().toString(36)}-${random()}-${random()}`;
}
