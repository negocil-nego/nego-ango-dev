# @nego-ango/web-core

O que o `web-client` e o `web-admin` têm em comum: cores, componentes, sessão e pedidos ao backend. É um pacote interno, não vai para o npm. As aplicações usam o código fonte directamente, por isso não precisa de build.

## Como o código está organizado

Sugestão de ordem de estudo:

| Ficheiro | Papel |
| --- | --- |
| `src/api/types.ts` | A forma dos dados que o backend devolve |
| `src/api/client.ts` | `api()` faz um pedido e `useApi()` lê dados numa página |
| `src/server/index.ts` | Corre no servidor do Next.js: cookie da sessão e reencaminhamento |
| `theme.css` | Cores, para os modos claro e escuro |
| `src/ui/index.tsx` | Botões, campos, avisos, janelas e paginação |
| `src/ui/button-class.ts` | Aspecto dos botões, também para páginas do servidor |
| `src/ui/Shell.tsx` | Barra de topo |
| `src/ui/LoginForm.tsx` | Formulário de entrada |
| `src/catalog/FormBuilder.tsx` | Construtor de formulários: campos, tipos e ordem |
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

Altere os valores no `theme.css`. As classes do Tailwind usam esses nomes, como `bg-surface`, `text-muted` e `border-accent`.
