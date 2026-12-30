import { C, Note, Section, Step, Table } from "./parts";

/** O que é igual nos três SDKs. */
export function CredentialsStep() {
  return (
    <Step title="Publique um fluxo e gere as credenciais">
      No painel, desenhe o fluxo do projecto e carregue em Publicar. Depois, no separador
      Credenciais, gere uma chave e guarde a senha.
    </Step>
  );
}

export function WebhookStep() {
  return (
    <Step title="Confirme o pedido no seu servidor">
      <C>onSubmitted</C> indica que a plataforma recebeu o formulário, não que o pagamento foi
      feito. Confirme-o no seu servidor, através do webhook do projecto.
    </Step>
  );
}

/** Os três SDKs usam os nomes do ColorScheme do Flutter. */
export function ColorTable({ header }: { header: boolean }) {
  const rows = [
    ["primary, onPrimary", "Botão principal e o texto dele"],
    ["secondary", "Contorno do que está escolhido, ícones e botões secundários"],
    ["surface", "Fundo das telas"],
    ["surfaceContainer", "Fundo dos cartões no React; fundo da pesquisa no React Native e no Flutter"],
    ["onSurface, onSurfaceVariant", "Texto principal e explicações"],
    ["outlineVariant", "Contorno dos cartões e dos campos"],
    ...(header ? [["inverseSurface, onInverseSurface", "Cabeçalho do bottom sheet e o texto dele"]] : []),
    ["error", "Mensagens de erro"],
  ];
  return (
    <Table head={["Cor", "Onde aparece"]} rows={rows.map(([name, use]) => [<C key="cor">{name}</C>, use])} />
  );
}

export function SecuritySection() {
  return (
    <Section id="seguranca" title="Segurança">
      <p className="text-muted">
        Quem tem a sua aplicação consegue descobrir a chave e a senha que ela usa. Por isso,{" "}
        <C>apiPassword</C> é uma senha gerada para o projecto e só permite ler os serviços
        publicados e enviar formulários.
      </p>
      <Note>Nunca use aqui a senha da sua conta.</Note>
    </Section>
  );
}
