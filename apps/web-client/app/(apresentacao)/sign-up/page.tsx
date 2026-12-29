import { AuthDialog } from "../_auth/AuthDialog";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <AuthDialog
      title="Criar conta"
      description="Só precisa de um email e de uma senha."
      question="Já tem conta?"
      other={{ href: "/sign-in", label: "Entrar" }}
    >
      <SignUpForm />
    </AuthDialog>
  );
}
