# Dados iniciais (seed)

- `nego-seed.json`: administradores, grupos e formulários partilhados. Os administradores e os grupos só são gravados com a base de dados vazia. Os serviços de exemplo que tinha (Negofly, Ande, Angoplay, etc.) foram retirados, e a migração `V7` elimina-os das bases de dados que já os tinham.
- Uma pasta por categoria, como `electronic-payment/`, `payments/`, `tv-and-streaming/`, `service-public/` e `telecommunications/`, com um ficheiro `.json` por serviço. O backend lê todas as pastas em cada arranque e cria os serviços que ainda não existem. Um serviço que já existe não é alterado, para não apagar o que foi mudado no `web-admin`.

Para acrescentar um serviço, basta criar um ficheiro novo. Não é preciso mexer em código.

## Identificadores

| Campo | O que pôr |
| --- | --- |
| `uuid` | Um valor novo. Nunca se repete, nem noutro ficheiro. Ao copiar um ficheiro para criar outro, troque todos |
| `id` | `"auto"`. O primeiro da lista fica com o número 1, o segundo com o 2 |
| `formId`, `formIds` | O número do formulário **dentro do mesmo ficheiro**. Com um só formulário, é sempre 1 |
| `groupId` | O número do grupo no `nego-seed.json`. 1 Pagamento electrónico, 2 Serviços públicos, 3 Telecomunicações, 4 TV e Streaming, 5 Pagamentos. Ao retirar ou trocar a ordem de um grupo, acerte este número em todos os ficheiros |
| `dependenceFormId` | O `uuid` do campo que tem de estar preenchido antes, e não o de uma das suas opções. Esse campo tem de ter um `order` menor |
| `optionId` | O `uuid` de uma opção do campo de que o switch depende |

## Acrescentar um grupo

Ponha o grupo novo no fim de `serviceGroups`, para os números dos outros não mudarem. Como o `nego-seed.json` só cria grupos com a base de dados vazia, acrescente também uma migração que o crie nas que já existem, com o mesmo `uuid`. O exemplo é a `V12__grupo_pagamentos.sql`.

## Formulários partilhados

Quando vários serviços usam o mesmo formulário, ele escreve-se uma só vez no `nego-seed.json`, com uma `key`:

```json
"forms": [{ "id": "auto", "uuid": "…", "name": "Pagamento Referência", "key": "REFERENCE_PAYMENT" }]
```

Os seus campos ficam no `forms-input` do mesmo `nego-seed.json`. No ficheiro do serviço basta a `formKey`, sem `uuid` nem `forms-input`:

```json
"formIds": [1]
"forms": [{ "formKey": "REFERENCE_PAYMENT" }]
```

O `formIds` continua a ser o número do formulário na lista `forms` do ficheiro do serviço. Cada serviço recebe uma cópia do formulário quando é criado. Mudar o formulário partilhado depois disso só afecta os serviços que ainda não foram criados.

Os formulários partilhados que existem:

| `key` | Campos | Usado por |
| --- | --- | --- |
| `REFERENCE_PAYMENT` | Entidade, Referência, Valor | `electronic-payment/` |
| `REFERENCE_AMOUNT` | Referência, Valor | `payments/` (Pagamento por referência e Pagamento ao Estado) |

O campo Valor do segundo é do tipo `amount`: só aceita um valor maior do que zero, com duas casas decimais no máximo.

## Verificação

Como os números só valem dentro do ficheiro, dois ficheiros nunca entram em conflito.

Se houver um uuid repetido, uma referência que não existe ou uma opção do switch em falta, o backend não arranca e diz em que ficheiro está o erro. O teste `SeedFilesTests` faz a mesma verificação sem base de dados:

```bash
./mvnw test -Dtest=SeedFilesTests
```
