import type { NewAccount } from "@nego-ango/web-core";
import { Button, CopyField, Dialog } from "@nego-ango/web-core";

/** A senha criada pelo backend. Não fica guardada em lado nenhum, por isso só se vê nesta janela. */
export function NewUserPassword({ account, onClose }: { account: NewAccount; onClose: () => void }) {
  return (
    <Dialog title={`Conta de ${account.user.name} criada`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Entregue estes dados à pessoa. A senha não volta a aparecer depois de fechar esta janela.
        </p>
        <CopyField label="Email" value={account.user.email} />
        <CopyField label="Senha" value={account.password} />
        <Button variant="primary" className="self-end" onClick={onClose}>
          Já copiei
        </Button>
      </div>
    </Dialog>
  );
}
