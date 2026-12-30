# Apresentação

A página inicial do `web-client`, com a entrada e o registo em janela.

## Como funciona a janela

| Endereço | O que aparece |
| --- | --- |
| `/` | A apresentação |
| `/sign-in` | A apresentação, com a janela de entrada por cima |
| `/sign-up` | A apresentação, com a janela de registo por cima |
| `/reset-password` | A apresentação, com a janela para recuperar a senha |

A apresentação está no `layout.tsx`. No Next.js, o layout continua no ecrã quando se muda entre páginas da mesma pasta, por isso só a janela muda. Como cada janela tem um endereço, o botão de voltar fecha-a e pode enviar-se uma ligação directa para o registo.

A apresentação abre com e sem sessão. Com sessão, a barra de topo mostra a inicial da pessoa em vez de "Entrar", e os botões "Criar conta" passam a "Abrir o painel". As peças estão em [`_site`](../_site/README.md). Quem já tem sessão e abre uma das três janelas vai para `/dashboard`. Essa regra está no `proxy.ts`.

## Ordem de estudo

1. `layout.tsx`: junta as secções da página.
2. `sign-in/`, `sign-up/` e `reset-password/`: em cada pasta, a página e o formulário dessa janela.
3. `_auth/AuthDialog.tsx`: a janela em duas colunas. Trata de abrir, fechar e trocar.
4. `_landing/flow-demo/`: o editor em miniatura. Comece no `FlowDemo.tsx`; o `Board.tsx` é o quadro e o `Phone.tsx` o telemóvel. O estado são os grupos ligados, o serviço escolhido e se o pedido foi enviado. O telemóvel é desenhado a partir desse estado.
5. [`../_site`](../_site/README.md): a barra de topo, as cores e o modo escuro, partilhados com a documentação.

O `_` em `_auth` e `_landing` diz ao Next.js que as pastas não são páginas.

| Ficheiro em `_auth/` | Papel |
| --- | --- |
| `AuthDialog.tsx` | A janela |
| `AuthArt.tsx` | A imagem da coluna direita: o fluxo ligado a um telemóvel com os serviços. É feita em HTML e SVG, e esconde-se em ecrãs pequenos |
| `GoogleButton.tsx` | O botão do Google, igual nas janelas de entrar e de criar conta |
| `ConfirmEmail.tsx` | O passo de confirmar o email |
| `session.ts` | Passa do Firebase para a sessão e escolhe a mensagem de cada erro |
| `PasswordField.tsx` | Campo de senha com o botão de mostrar |

| Ficheiro em `_landing/` | Papel |
| --- | --- |
| `Hero.tsx` | Abertura |
| `Technologies.tsx` | As tecnologias com SDK, com o ícone e a ligação para a documentação |
| `Steps.tsx` | Os três passos |
| `SdkSection.tsx`, `SdkCode.tsx` | Exemplos de código e separadores |
| `Catalog.tsx`, `Closing.tsx` | Serviços do catálogo, chamada final e rodapé |
| `catalog-data.ts`, `logos/` | Grupos, serviços e logótipos, iguais aos dos seeders do backend |
| `samples.ts` | Texto dos exemplos de código |

## Contas

As contas dos clientes estão no Firebase, que guarda as senhas e envia os emails. O `web-client` usa só a parte de cliente do Firebase.

| Passo | O que acontece |
| --- | --- |
| Criar conta | Pede só email e senha. O Firebase envia uma ligação para confirmar o email |
| Confirmar | Depois de abrir a ligação, a pessoa carrega em **Já confirmei** e entra |
| Entrar | Com email e senha ou com o Google. Se o email não estiver confirmado, volta ao passo anterior |
| Recuperar a senha | O Firebase envia uma ligação e mostra a página onde se escolhe a senha nova |

### Do Firebase à sessão

1. `lib/firebase.ts` fala com o Firebase e devolve a pessoa (`User`).
2. `_auth/session.ts` pede-lhe o `idToken`, um texto assinado que diz quem é a pessoa, e envia-o para `/api/session/firebase`, no próprio Next.js.
3. O Next.js passa-o ao backend, que confirma a assinatura e cria a conta na primeira vez. Veja o [README de `auth`](../../../backend/src/main/java/com/negocil/ango/dev/common/auth/README.md).
4. O Next.js guarda a sessão num cookie `httpOnly`.

As contas criadas antes do Firebase têm a senha no backend. Por isso, quando o Firebase não reconhece o email e a senha, o `login-form.tsx` tenta o backend. Estas contas não recebem o email de recuperação. Quem perdeu a senha cria conta com o mesmo email e fica com os projectos que já tinha.

### O que tem de estar activo no Firebase

Na [consola do Firebase](https://console.firebase.google.com/project/nego-ango-dev/authentication/providers):

1. Em **Sign-in method**, active **Email/Password** e **Google**.
2. Em **Settings > Authorized domains**, junte o domínio do site, como `nego-ango-dev-eta.vercel.app`.
3. Em **Templates**, pode mudar o texto dos emails.

### Configuração

O `lib/firebase.ts` lê quatro variáveis, que estão no `.env` (fora do git) e têm de estar também na Vercel:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Depois de as mudar na Vercel, publique outra vez, porque os valores entram na aplicação quando ela é compilada. O prefixo `NEXT_PUBLIC_` quer dizer que chegam ao browser: qualquer visitante os pode ver. A protecção das contas vem dos **Authorized domains** e da confirmação do token no backend.

O ficheiro `...firebase-adminsdk....json` não é usado e não deve ir.

São usados os pacotes `@firebase/app` e `@firebase/auth`, que são os que o pacote `firebase` reexporta. O pacote completo instalava uma segunda cópia do Next.js neste repositório.

## Mudar

- **Cores:** estão no [`_site/styles/colors.css`](../_site/README.md). As do desenho da janela estão no `AuthArt.tsx`.
- **Textos:** estão em cada secção.
- **Nomes e logótipos:** são os das empresas reais que estão nos seeders. Ainda não há integração directa com elas, e a secção do catálogo diz isso. Mude esse texto quando houver.
- **Serviços:** são uma cópia dos ficheiros de [`db/seed`](../../../backend/src/main/resources/db/seed/README.md). A página não chama o backend, para abrir mesmo que ele esteja em baixo. Se o catálogo mudar, actualize o `catalog-data.ts` e ponha o logótipo em `_landing/logos`. Um serviço sem logótipo mostra a inicial do nome.
- **Exemplos de código:** seguem os README dos SDKs. Se um SDK mudar, actualize o `samples.ts`.
