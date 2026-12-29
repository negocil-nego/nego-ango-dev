import { FirebaseError, getApps, initializeApp } from "@firebase/app";
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  inMemoryPersistence,
  initializeAuth,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "@firebase/auth";
import type { Auth, User } from "@firebase/auth";

export type { User };

/**
 * Configuração da aplicação Web do Firebase, lida do .env. O Next.js copia estes valores para o
 * código do browser quando compila, por isso não são secretos. A chave da conta de serviço é, e
 * nunca deve entrar aqui.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** Falso quando falta a configuração no .env ou na Vercel. */
export const firebaseEnabled = Boolean(config.apiKey && config.authDomain);

let auth: Auth | undefined;

/**
 * Prepara o Firebase antes do clique. Se só começasse no clique, o Safari podia bloquear a janela
 * da Google. Nada fica guardado no browser, porque a sessão é o cookie do Next.js.
 */
export function prepareFirebase(): Auth {
  if (!auth) {
    auth = initializeAuth(getApps()[0] ?? initializeApp(config), {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
    // A língua dos emails e das páginas do Firebase.
    auth.languageCode = "pt-PT";
  }
  return auth;
}

/** Abre a janela da Google. */
export async function chooseGoogleAccount(): Promise<User> {
  const provider = new GoogleAuthProvider();
  // Quem tem várias contas escolhe sempre qual usar.
  provider.setCustomParameters({ prompt: "select_account" });
  return (await signInWithPopup(prepareFirebase(), provider)).user;
}

export async function createAccount(email: string, password: string): Promise<User> {
  return (await createUserWithEmailAndPassword(prepareFirebase(), email, password)).user;
}

export async function signInWithPassword(email: string, password: string): Promise<User> {
  return (await signInWithEmailAndPassword(prepareFirebase(), email, password)).user;
}

/** Depois de abrir a ligação do email, a pessoa volta à página de entrada. */
const comeBack = () => ({ url: `${window.location.origin}/sign-in` });

export function sendConfirmation(user: User): Promise<void> {
  return sendEmailVerification(user, comeBack());
}

export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(prepareFirebase(), email, comeBack());
  } catch (error) {
    // Não se diz se a conta existe, para ninguém descobrir quem está registado.
    if (!hasCode(error, "auth/user-not-found")) throw error;
  }
}

export function hasCode(error: unknown, ...codes: string[]): boolean {
  return error instanceof FirebaseError && codes.includes(error.code);
}
