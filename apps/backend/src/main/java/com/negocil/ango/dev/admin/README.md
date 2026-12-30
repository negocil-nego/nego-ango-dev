# admin

O backend do painel de administração (`web-admin`). Todas as rotas começam por `/api/admin`.

| Pasta | O que faz |
| --- | --- |
| [`audit`](audit/README.md) | Regista o que cada administrador altera |
| `overview` | Os números da página inicial do painel, numa só resposta |
| [`project`](project/README.md) | Mostra os projectos de todas as contas, e aprova ou recusa |
| [`auth`](auth/README.md) | Lista e cria contas, muda o cargo e desactiva |
| [`role`](role/README.md) | Os cargos e as permissões de cada um |
| `catalog` | Gere grupos, formulários e serviços, e aprova os serviços dos clientes |
| `config` | Confirma a permissão de cada rota (`AdminAccess`) e limita os pedidos nas rotas dos documentos |
| `publisher` | Aprova ou recusa contratos e dados de quem publica |
| [`seed`](seed/README.md) | Cria o administrador e o catálogo quando o backend arranca |
| `webhook` | Mostra as entregas que falharam e volta a enviá-las |

O `admin` só usa código de `admin` e de [`common`](../common/README.md). **Nunca importa nada de `client`**, e por isso continua a funcionar quando essa pasta for apagada.
