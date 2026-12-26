# Apresentação

A página inicial do `web-client`, para quem ainda não tem sessão, com a entrada e o registo em janela.

## Como funciona a janela

| Endereço | O que aparece |
| --- | --- |
| `/` | A apresentação |
| `/entrar` | A apresentação, com a janela de entrada por cima |
| `/criar-conta` | A apresentação, com a janela de registo por cima |

A apresentação está no `layout.tsx`. No Next.js, o layout continua no ecrã quando se muda entre páginas da mesma pasta, por isso só a janela muda. Como cada janela tem um endereço, o botão de voltar fecha-a e pode enviar-se uma ligação directa para o registo.

Quem já tem sessão e abre um destes endereços vai para `/projectos`. Essa regra está no `proxy.ts`.

## Ordem de estudo

1. `layout.tsx`: junta as secções da página.
2. `entrar/` e `criar-conta/`: em cada pasta, a página e o formulário dessa janela.
3. `_auth/AuthDialog.tsx`: a janela em duas colunas. Trata de abrir, fechar e trocar.
4. `_landing/FlowDemo.tsx`: o editor em miniatura. O estado são os grupos ligados, o serviço escolhido e se o pedido foi enviado. O telemóvel é desenhado a partir desse estado.
5. [`../_site`](../_site/README.md): a barra de topo, as cores e o modo escuro, partilhados com a documentação.

O `_` em `_auth` e `_landing` diz ao Next.js que as pastas não são páginas.

| Ficheiro em `_auth/` | Papel |
| --- | --- |
| `AuthDialog.tsx` | A janela |
| `AuthArt.tsx` | O desenho da coluna direita, em SVG. Esconde-se em ecrãs pequenos |
| `PasswordField.tsx` | Campo de senha com o botão de mostrar |

| Ficheiro em `_landing/` | Papel |
| --- | --- |
| `Hero.tsx` | Abertura |
| `Steps.tsx` | Os três passos |
| `SdkSection.tsx`, `SdkCode.tsx` | Exemplos de código e separadores |
| `Catalog.tsx`, `Closing.tsx` | Serviços do catálogo, chamada final e rodapé |
| `catalog-data.ts`, `logos/` | Grupos, serviços e logótipos reduzidos |
| `samples.ts` | Texto dos exemplos de código |

## Mudar

- **Cores:** estão no [`_site/site.css`](../_site/README.md). As do desenho da janela estão no `AuthArt.tsx`.
- **Textos:** estão em cada secção.
- **Serviços:** são uma cópia do `nego-seed.json`. A página não chama o backend, para abrir mesmo que ele esteja em baixo. Se o catálogo mudar, actualize o `catalog-data.ts`.
- **Exemplos de código:** seguem os README dos SDKs. Se um SDK mudar, actualize o `samples.ts`.
