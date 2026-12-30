# auth

Contas de utilizador e início de sessão. Há duas portas de entrada, e as duas acabam no mesmo token JWT do backend, válido por 12 horas:

| Rota | Quem usa |
| --- | --- |
| `POST /api/auth/firebase` | Clientes, com o Google ou com email e senha. Na primeira vez, cria a conta |
| `POST /api/auth/login` | Administradores e contas criadas antes do Firebase, cuja senha está no backend |

A entrada com senha está nesta pasta, no `AuthService`. A do Firebase está em `client/auth`, no `FirebaseSignIn`. As duas acabam no `SessionTokens`, que cria o token. Nos pedidos seguintes, o Spring Security confirma a assinatura do token e o `CurrentUserConverter` lê o utilizador na base de dados. Custa uma leitura por pedido, mas permite que desactivar uma conta tenha efeito imediato.

## Entrar com o Firebase

1. O browser cria a conta ou entra no Firebase e recebe um token, o `idToken`. A senha nunca passa pelo backend.
2. O `FirebaseController` recebe o token.
3. O `FirebaseTokenVerifier` confirma a assinatura com as chaves públicas da Google. Confirma também que o token é do projecto `FIREBASE_PROJECT_ID`, que não expirou e que **o email está confirmado**.
4. O `FirebaseAccounts` procura a conta pela coluna `firebase_uid`. Se não existir, procura pelo email. Se também não existir, cria-a com um nome de utilizador tirado do email.

A chave privada da conta de serviço (`...firebase-adminsdk....json`) **não é precisa**, porque confirmar uma assinatura só exige a chave pública. Não a ponha no git, na Vercel nem no Render.

## Contas antigas

Quem tinha conta com senha no backend continua a entrar com ela. Se criar conta no Firebase com o mesmo email, fica com a conta antiga e os seus projectos, e a senha antiga deixa de servir. Isto só é seguro porque o Firebase confirma o email primeiro.

As contas de administração não se juntam, porque o painel de administração entra com a senha do backend.

## Recuperar a senha

É o Firebase que envia o email e guarda a senha nova. O backend não participa.

## Perfis

Há dois perfis em `Role`: `CLIENT`, atribuído a quem cria conta, e `ADMIN`. Uma conta `ADMIN` tem sempre um cargo, o `AdminRole`, e é ele que diz que `Permission` a pessoa tem. A conta guarda isto no `UserAccess`, e `user.can(...)` responde se pode fazer algo.

As tabelas estão aqui porque a segurança dos dois lados as usa. A gestão está em [`admin/role`](../../admin/role/README.md) e em [`admin/auth`](../../admin/auth/README.md).
