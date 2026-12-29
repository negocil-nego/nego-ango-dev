# Dados iniciais (seed)

- `nego-seed.json`: administradores, grupos e serviços base. Só é lido com a base de dados vazia.
- Uma pasta por categoria, como `tv-and-streaming/`, com um ficheiro `.json` por serviço. O backend lê todas as pastas em cada arranque e cria os serviços que ainda não existem. Um serviço que já existe não é alterado, para não apagar o que foi mudado no `web-admin`.

Para acrescentar um serviço, basta criar um ficheiro novo. Não é preciso mexer em código.

## Identificadores

| Campo | O que pôr |
| --- | --- |
| `uuid` | Um valor novo. Nunca se repete, nem noutro ficheiro |
| `id` | `"auto"`. O primeiro da lista fica com o número 1, o segundo com o 2 |
| `formId`, `formIds` | O número do formulário **dentro do mesmo ficheiro**. Com um só formulário, é sempre 1 |
| `groupId` | O número do grupo no `nego-seed.json`. TV e Streaming é o 5 |
| `dependenceFormId` | O `uuid` do campo que tem de estar preenchido antes. Esse campo tem de ter um `order` menor |
| `optionId` | O `uuid` de uma opção do campo de que o switch depende |

Como os números só valem dentro do ficheiro, dois ficheiros nunca entram em conflito.

Se houver um uuid repetido, uma referência que não existe ou uma opção do switch em falta, o backend não arranca e diz em que ficheiro está o erro. O teste `SeedFilesTests` faz a mesma verificação sem base de dados:

```bash
./mvnw test -Dtest=SeedFilesTests
```
