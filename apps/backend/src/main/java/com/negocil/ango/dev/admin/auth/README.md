# auth

As contas, vistas pelo painel de administração.

| Rota | Permissão | Para que serve |
| --- | --- | --- |
| `GET /api/admin/users` e `/totals` | `USERS_VIEW` | Lista as contas e conta as de cada filtro |
| `POST /api/admin/users` | `USERS_MANAGE` | Cria uma conta do painel, já com um cargo |
| `PUT /api/admin/users/{id}` | `USERS_MANAGE` | Muda o cargo, ou activa e desactiva |

O `AccountManager` cria a senha da conta nova e devolve-a **uma só vez**. Na base de dados fica cifrada com BCrypt, por isso ninguém a consegue voltar a ver.

As contas dos clientes não se criam aqui: são os próprios que as criam no `web-client`, com o Firebase.

Quem pode dar cada cargo está explicado em [`role`](../role/README.md).
