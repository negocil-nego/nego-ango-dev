import { AuthDialog } from "../_auth/AuthDialog";
import { RecoverForm } from "./recover-form";

export default function RecoverPage() {
  return (
    <AuthDialog
      title="Recuperar a senha"
      description="Enviamos uma ligação para escolher uma senha nova."
      question="Já se lembrou?"
      other={{ href: "/sign-in", label: "Entrar" }}
    >
      <RecoverForm />
    </AuthDialog>
  );
}
