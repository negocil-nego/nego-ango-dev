# catalog

Grupos, serviços e formulários disponíveis na plataforma.

## Serviço e versão

Um serviço divide-se em duas tabelas:

- `CatalogService`: quem é o dono, a que grupo pertence e se está suspenso.
- `ServiceVersion`: o nome, o logótipo e os formulários.

A separação permite que um cliente prepare a versão 2 enquanto a versão 1, já aprovada, continua em uso.

## Aprovação

```text
DRAFT ──enviar──> IN_REVIEW ──aprovar──> APPROVED
  ^                   │
  └──corrigir── REJECTED <──rejeitar
```

As regras de cada passagem estão no `ReviewedEntity`, de que o `ServiceVersion` herda (`submit`, `approve`, `reject`). O `CatalogManager` trata do que os clientes fazem com os seus serviços e o `PlatformCatalog` do que faz a administração. Cada grupo de rotas da administração tem o seu ficheiro: `AdminGroupController`, `AdminFormController` e `AdminServiceController`. Os serviços da plataforma não têm dono e ficam logo aprovados.

## Formulários

`FormDefinition` é um formulário e `FormField` um campo, com tipo `text`, `number`, `amount` ou `select`. São guardados em JSON, porque se lêem e gravam sempre por inteiro.

`FormTemplate` é um formulário base. Ao ser usado num serviço é copiado, por isso alterá-lo não muda os serviços existentes.

`FormRules` verifica as definições e, mais tarde, os valores que os clientes finais submetem.

## Empresas inventadas

Os serviços do `nego-seed.json` e os logótipos em `static/logos` são inventados, porque ainda não há integração com nenhuma empresa. A migração `V4__nomes_inventados.sql` troca os nomes reais que uma base de dados mais antiga ainda tenha, também nos fluxos já publicados e nos pedidos recebidos.
