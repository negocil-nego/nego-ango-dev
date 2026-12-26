import { AuthPage, LoginForm } from "@nego-ango/web-core";
import Link from "next/link";

export default function LoginPage() {
  return (
    <AuthPage title="Entrar">
      <LoginForm />
      <p className="text-sm text-muted">
        Ainda não tem conta?{" "}
        <Link href="/criar-conta" className="font-medium text-accent underline">
          Criar conta
        </Link>
      </p>
    </AuthPage>
  );
}
