# audit

Regista o que cada administrador altera: quem, o quê, em que alvo e quando.

- `AuditLog.record(...)` grava uma linha. É chamado pelos controladores `/api/admin/**`, sempre depois de a alteração ter corrido bem.
- `AuditAction` lista as acções possíveis.
- Aprovar e recusar contratos e dados de quem publica também fica registado.
- `AdminAuditController` devolve o registo em `GET /api/admin/audit`, do mais recente para o mais antigo. Não existe rota para o alterar ou apagar.

O nome do alvo é copiado para a linha. Assim, o registo continua a ler-se depois de o grupo ou o formulário ser eliminado.

Se criar uma rota de administração nova que altere dados, junte a acção ao `AuditAction` e chame o `record`.
