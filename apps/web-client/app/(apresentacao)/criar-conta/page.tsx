import { AuthDialog } from "../_auth/AuthDialog";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  return (
    <AuthDialog
      title="Criar conta"
      description="Crie o primeiro projecto logo a seguir."
      question="Já tem conta?"
      other={{ href: "/entrar", label: "Entrar" }}
    >
      <SignUpForm />
    </AuthDialog>
  );
}
