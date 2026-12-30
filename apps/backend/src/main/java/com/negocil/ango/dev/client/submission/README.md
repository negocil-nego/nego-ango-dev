# submission

O que o dono de um projecto vê dos formulários recebidos. Quem os recebe é o [`sdk`](../sdk/README.md).

| Rota | O que devolve |
| --- | --- |
| `GET /api/client/projects/{id}/submissions` | 25 submissões por página, das mais recentes para as mais antigas |
| `GET /api/client/projects/{id}/submissions/summary` | Total, totais por estado e serviços do mais para o menos usado |

A lista aceita estes filtros, todos opcionais, que se somam:

| Parâmetro | Exemplo | Procura |
| --- | --- | --- |
| `search` | `923` | No nome do serviço, no do formulário e nos valores preenchidos |
| `status` | `DEAD` | Pelo estado do webhook |
| `service` | id do serviço | Só esse serviço |
| `from` | `2026-12-30T00:00:00Z` | Desse momento em diante |
| `page` | `0` | A primeira página é a `0` |

## Como o código está organizado

- `SubmissionController`: as duas rotas. Um projecto de outra conta responde 404.
- `SubmissionFilter`: transforma os filtros escolhidos em condições da consulta.
- `SubmissionSearchRepository`: faz a consulta. Procura nas entregas do webhook, porque há uma por submissão e é lá que está o estado.
- `SubmissionTotals`: faz as contas do resumo em SQL.
- `SubmissionRow` e `SubmissionSummary`: a forma das respostas.

O resumo conta sempre o projecto inteiro, sem olhar para os filtros.
