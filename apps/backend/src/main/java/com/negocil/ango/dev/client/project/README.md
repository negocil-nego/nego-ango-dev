# project

Os projectos que os utilizadores criam no `web-client`. As tabelas `Project` e `FlowVersion`, com o desenho e o conteúdo publicado, estão em `common/project`.

## Do desenho ao SDK

1. O editor grava o desenho como `FlowGraph`, no rascunho do projecto. Inclui as posições no ecrã.
2. Ao publicar, o `ProjectPublication` confirma que o dono já disse se é pessoa ou empresa ([`publisher`](../../common/publisher/README.md)). Depois pede ao `FlowRules` que valide o desenho e o converta em `FlowContent`, que só tem o que os SDKs precisam.
3. O resultado fica numa `FlowVersion`, que nunca muda. Mexer no rascunho não afecta as aplicações até nova publicação.

A primeira publicação põe o projecto à espera da aprovação do administrador. Até lá, os serviços ficam em modo de teste. Os estados estão no [`publisher`](../../common/publisher/README.md).

Só entram na publicação os grupos ligados ao início do fluxo, ordenados de cima para baixo.

## Gravações em simultâneo

Cada gravação indica a `revision` que conhecia. Se outra janela gravou entretanto, o número não coincide e o backend recusa, em vez de apagar o trabalho dessa janela.

## Credenciais

Os SDKs pedem um `projectId`, uma `apiKey` e uma `apiPassword`. O `ProjectCreation` gera os três quando o projecto é criado.

| Valor | Onde está | Trocar | Desactivar |
| --- | --- | --- | --- |
| `projectId` | `SdkAccess`, dentro do `Project` | `POST …/sdk-id/rotate` | `POST …/sdk-id/disable` e `/enable` |
| `apiKey` | `ApiCredential` | `POST …/credentials/{id}/rotate-key` | `POST …/credentials/{id}/disable` e `/enable` |
| `apiPassword` | `ApiCredential`, só o resumo | `POST …/credentials/{id}/rotate-password` | Com a `apiKey`, porque só servem juntas |

O quarto valor, o `baseUrl`, é opcional no código. `PUT …/base-url` guarda no projecto o backend a usar, e vazio volta ao da plataforma. Um SDK sem `baseUrl` pergunta-o primeiro à plataforma, em `GET /api/public/projects/{projectId}/backend` (`SdkBackendController`, em `client/sdk`), e faz os pedidos seguintes ao endereço que receber. O backend escolhido tem de conhecer o mesmo projecto e as mesmas credenciais.

Trocar ou desactivar tem efeito no pedido seguinte de um SDK, que passa a receber 401.

- **O `projectId` não é a chave do projecto.** O `uuid` nunca muda e é o que o painel usa. O do `SdkAccess` é outro valor, por isso trocá-lo não mexe no fluxo, nas submissões nem no webhook, que continua a enviar o `uuid`. Os projectos anteriores à migração `V8` começaram com os dois iguais.
- **A senha só é mostrada quando é criada ou trocada**, porque a base de dados guarda apenas o resumo. Quem a perder troca-a por outra.
- Um projecto pode ter várias credenciais. Para trocar de chave sem parar a aplicação, crie outra credencial, actualize a aplicação e só depois desactive a antiga.
