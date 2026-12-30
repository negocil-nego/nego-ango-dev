# role

Os cargos do painel de administração e as permissões de cada um. Este modelo chama-se RBAC (*role-based access control*): as permissões dão-se ao cargo, e o cargo dá-se à pessoa.

| Rota | Permissão | Para que serve |
| --- | --- | --- |
| `GET /api/admin/roles` | `ROLES_VIEW` ou `USERS_MANAGE` | Lista os cargos e quantas contas têm cada um |
| `POST /api/admin/roles` | `ROLES_MANAGE` | Cria um cargo |
| `PUT /api/admin/roles/{id}` | `ROLES_MANAGE` | Muda o nome e as permissões |
| `DELETE /api/admin/roles/{id}` | `ROLES_MANAGE` | Elimina um cargo que ninguém tenha |

## Como se decide quem entra

1. O `Permission`, em `common/auth`, lista tudo o que se pode permitir. Cada menu tem uma permissão para ver (`_VIEW`) e, se houver algo para alterar, outra para gerir (`_MANAGE`). Dar `_MANAGE` dá também `_VIEW`.
2. Em cada pedido, o `CurrentUserConverter` lê a conta, o cargo e as permissões na base de dados. Por isso, mudar um cargo tem efeito logo, sem a pessoa voltar a entrar.
3. O `SecurityConfig` só deixa administradores chegar a `/api/admin/**`.
4. O `AdminAccess`, em `admin/config`, lê o `@Requires` da rota e confirma que o cargo tem uma das permissões. Se não tiver, responde 403.

Uma rota sem `@Requires` é recusada a todos. O `AdminAccessTests` falha se faltar em alguma.

## Regras

- O cargo **Administrador** foi criado pela migração V15 e tem sempre todas as permissões. Não se altera nem se elimina, para haver sempre quem consiga entrar em tudo.
- Ninguém dá, altera ou retira um cargo com permissões que não tem. Sem esta regra, quem gere utilizadores podia criar uma conta com acesso total e entrar com ela.
- Ninguém altera o seu próprio cargo nem o seu próprio acesso.

## Criar uma permissão nova

1. Acrescente-a ao `Permission`.
2. Ponha `@Requires(Permission.A_NOVA)` nas rotas.
3. No `web-admin`, acrescente-a ao tipo `Permission` do `web-core` e ao `nav.ts`. A página dos cargos lê essa lista.

O cargo Administrador recebe-a sozinho. Os outros só a têm quando alguém a marcar.
