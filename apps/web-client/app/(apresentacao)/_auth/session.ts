import { errorMessage, signInWithFirebase } from "@nego-ango/web-core";
import { FirebaseError } from "@firebase/app";
import type { User } from "@/lib/firebase";

/** Troca o token do Firebase pela sessão do backend e abre os projectos. */
export async function openSession(user: User) {
  // `true` pede um token novo. O antigo ainda diria que o email não está confirmado.
  await signInWithFirebase(await user.getIdToken(true));
  window.location.replace("/projectos");
}

const messages: Record<string, string> = {
  "auth/invalid-api-key": "Falta a configuração do Firebase neste site.",
  "auth/email-already-in-use": "Já existe uma conta com este email. Entre ou recupere a senha.",
  "auth/invalid-email": "Escreva um email válido.",
  "auth/weak-password": "Escolha uma senha mais difícil de adivinhar.",
  "auth/password-does-not-meet-requirements": "Escolha uma senha mais difícil de adivinhar.",
  "auth/too-many-requests": "Demasiadas tentativas. Aguarde uns minutos e tente novamente.",
  "auth/user-disabled": "Esta conta está desactivada.",
  "auth/popup-blocked": "O browser bloqueou a janela da Google. Permita janelas neste site.",
  "auth/network-request-failed": "Sem ligação ao Firebase. Verifique a internet e tente novamente.",
  "auth/unauthorized-domain": "Este endereço ainda não está autorizado no Firebase.",
  "auth/unauthorized-continue-uri": "Este endereço ainda não está autorizado no Firebase.",
  "auth/operation-not-allowed": "Esta forma de entrar ainda não está activa no Firebase.",
};

export function authErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) return errorMessage(error);
  return messages[error.code] ?? "Não foi possível continuar. Tente novamente.";
}
