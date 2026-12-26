# auth

Contas de utilizador e início de sessão.

1. `AuthController` recebe o email e a senha.
2. `AuthService` compara a senha com o resumo BCrypt guardado e cria um token JWT, válido por 12 horas.
3. Nos pedidos seguintes, o Spring Security confirma a assinatura do token e o `CurrentUserConverter` lê o utilizador na base de dados.

O passo 3 custa uma leitura por pedido, mas permite que desactivar uma conta tenha efeito imediato.

Há dois perfis em `Role`: `CLIENT`, atribuído a quem cria conta, e `ADMIN`. O `AdminUserController` permite ao administrador mudar o perfil ou desactivar contas, excepto a sua.
