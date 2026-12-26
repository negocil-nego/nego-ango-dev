import { AuthPage } from "@nego-ango/web-core";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <AuthPage title="Criar conta">
      <SignUpForm />
      <p className="text-sm text-muted">
        Já tem conta?{" "}
        <Link href="/entrar" className="font-medium text-accent underline">
          Entrar
        </Link>
      </p>
    </AuthPage>
  );
}
