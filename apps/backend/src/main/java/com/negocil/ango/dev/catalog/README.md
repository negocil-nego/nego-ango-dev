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

As regras de cada passagem estão nos métodos de `ServiceVersion` (`submit`, `approve`, `reject`). O `CatalogManager` verifica quem pode fazer o quê. Os serviços da plataforma não têm dono e ficam logo aprovados.

## Formulários

`FormDefinition` é um formulário e `FormField` um campo, com tipo `text`, `number`, `amount` ou `select`. São guardados em JSON, porque se lêem e gravam sempre por inteiro.

`FormTemplate` é um formulário base. Ao ser usado num serviço é copiado, por isso alterá-lo não muda os serviços existentes.

`FormRules` verifica as definições e, mais tarde, os valores que os clientes finais submetem.
