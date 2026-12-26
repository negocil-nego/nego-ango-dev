import { AuthDialog } from "../_auth/AuthDialog";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <AuthDialog
      title="Entrar"
      description="Entre para continuar os seus projectos."
      question="Ainda não tem conta?"
      other={{ href: "/criar-conta", label: "Criar conta" }}
    >
      <LoginForm />
    </AuthDialog>
  );
}
