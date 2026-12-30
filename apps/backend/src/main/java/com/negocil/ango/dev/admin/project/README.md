# project

O administrador vê os projectos de todas as contas e responde. Os projectos eliminados não aparecem.

| Rota | Para que serve |
| --- | --- |
| `GET /api/admin/projects` | Lista de 20 em 20, com `search`, `status` e `page` |
| `GET /api/admin/projects/totals` | Quantos há em cada estado |
| `GET /api/admin/projects/{id}` | O projecto, o dono, os contratos e os documentos |
| `POST /api/admin/projects/{id}/approve` e `/reject` | A resposta. Recusar pede um motivo |

## Como se lê o código

1. O `ProjectReview`, em `common/project`, guarda o estado e as passagens permitidas entre estados.
2. O `ProjectFlow` diz que serviços tem um projecto: os da última publicação ou, se nunca foi publicado, os do rascunho.
3. O `ProjectListing` faz as listas. Lê os fluxos e os serviços de uma página inteira de uma vez, em vez de um pedido por projecto.
4. O `ProjectFiles` junta tudo o que a página de detalhe mostra.
5. O `ProjectAnswers` bloqueia o projecto e responde. Se o dono publicar no mesmo instante, um espera pelo outro.

O segredo do webhook e as credenciais nunca saem nestas respostas. O que a aprovação muda para os SDKs está explicado no [`publisher`](../../common/publisher/README.md).
