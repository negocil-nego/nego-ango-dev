# @nego-ango/web-core

O que o `web-client` e o `web-admin` têm em comum: cores, componentes, sessão e pedidos ao backend. É um pacote interno, não vai para o npm. As aplicações usam o código fonte directamente, por isso não precisa de build.

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa. Sugestão de ordem de estudo:

| Ficheiro | Papel |
| --- | --- |
| `src/api/types/` | A forma dos dados que o backend devolve, um ficheiro por assunto |
| `src/api/client.ts` | `api()` faz um pedido e `useApi()` lê dados numa página |
| `src/server/` | Corre no servidor do Next.js. `session.ts` trata do cookie da sessão, `proxy.ts` reencaminha os pedidos e `guard.ts` protege as páginas |
| `theme.css` | Cores, para os modos claro e escuro |
| `src/ui/` | Botões, campos, avisos, janelas e paginação, um ficheiro por tipo |
| `src/ui/Icon.tsx`, `IconButton.tsx` e `CopyButton.tsx` | Ícones e botões só com ícone, ao estilo do Material Design. O `fill` dá-lhes um círculo cheio, para terem mais destaque |
| `src/ui/ConfirmBar.tsx` | Confirmação por escrito de um botão de ícone |
| `src/ui/FileField.tsx` e `DocumentLink.tsx` | Escolher um ficheiro, que é logo enviado, e abrir um documento pelo link curto |
| `src/api/documents.ts` | Envio de um documento ao backend |
| `src/server/files.ts` | Rota `/d/[code]` das aplicações. Pede o ficheiro ao backend com a sessão da pessoa |
| `src/ui/button-class.ts` | Aspecto dos botões, também para páginas do servidor |
| `src/ui/Brand.tsx` | Logótipo e nome Ovikele. O desenho está no `public/logo.svg` de cada aplicação |
| `src/ui/theme.ts` | Lê e guarda a escolha entre modo claro e escuro |
| `src/ui/Menu.tsx` | Botão que abre uma lista de opções |
| `src/ui/MenuParts.tsx` | O interior da lista: grupos separados por linhas (`MenuGroup`) e o ícone com o texto de cada opção (`MenuLabel`) |
| `src/ui/Pie.tsx` | Gráfico de pizza em SVG, sem biblioteca. Recebe as fatias já com nome e cor |
| `src/ui/LoginForm.tsx` | Formulário de entrada |
| `src/catalog/FormBuilder.tsx` | Construtor de formulários. É feito de `FormCard`, `FieldList`, `FieldRow`, `FieldEditor`, `DependenceField`, `OptionsField` e `SwitchField` |
| `src/catalog/dependence.ts` | Regras dos campos dependentes: acertar as ligações, ordenar e copiar |
| `src/catalog/options.ts` | Opções das listas e o valor criado a partir do nome |
| `src/catalog/ServiceEditor.tsx` | Criar e alterar um serviço |
| `src/catalog/forms.ts` | Funções sobre formulários, sem React |

## Ler e gravar dados

```tsx
const { data, error, mutate } = useApi<Project[]>("/client/projects");

await api("/client/projects", "POST", { name: "Loja" });
await mutate(); // volta a ler a lista
```

O caminho é o do backend sem o `/api`. Os erros são do tipo `ApiError`: `errorMessage(erro)` dá o texto a mostrar e `fieldErrorsOf(erro)` dá as mensagens de cada campo.

## Mudar as cores

O `web-admin` usa estes valores tal como estão, e muda de modo com `data-theme="dark"` no `html`. O `web-client` substitui-os pelos do `app/_site/styles/`. São as mesmas cores, por isso altere-as nos dois sítios.

Altere os valores no `theme.css`. As classes do Tailwind usam esses nomes, como `bg-surface`, `text-muted` e `border-accent`. Para texto na cor principal use `text-link`, e não `text-accent`: a cor principal é amarelo, que não se lê sobre branco.
