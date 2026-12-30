# document

Aqui estão a tabela, a abertura dos links e a ligação ao Firebase. O envio e a limpeza estão em `client/document`, porque só os clientes enviam ficheiros.

Os documentos que os utilizadores enviam: contratos, BI, alvará e conformidade de dívida na AGT.

## Enviar

`POST /api/client/documents` recebe um ficheiro no campo `file`.

1. O `DocumentType` lê os primeiros bytes e só aceita PDF, JPEG e PNG. O nome e o tipo indicados pelo browser não contam.
2. O `DocumentUploads` guarda o ficheiro no Firebase Storage, através do `FirebaseStorage`, com um nome aleatório.
3. Só depois de o envio correr bem é que o documento fica na base de dados, com um código de 10 caracteres.
4. A resposta traz o link curto, como `/d/NZcTdck9gW`.

O limite é de 4 MB, porque a Vercel não deixa passar pedidos maiores do que 4,5 MB.

## Abrir

`GET /api/d/{código}` funciona como um encurtador de links, com uma diferença: **não reencaminha**. Um reencaminhamento mostraria o endereço do Firebase, por isso o backend vai buscar o ficheiro e entrega-o ele próprio.

| Quem abre | Resposta |
| --- | --- |
| O dono do documento | O ficheiro |
| Um administrador | O ficheiro |
| Outra conta | 404, igual ao de um código que não existe |
| Sem sessão | 401 na API. No site, vai para a página de entrada |

O ficheiro segue com `no-store`, para não ficar guardado no browser.

## Acesso ao Firebase

O `ServiceAccountKey` lê a chave e assina um pedido. O `StorageCredentials` troca-o por um token temporário, usado em todos os envios até perto de expirar. A assinatura usa a Nimbus, que o projecto já tinha para as sessões, por isso não há bibliotecas novas no `pom.xml`.

## Limites

Por conta e por minuto: 20 envios e 60 aberturas. Quem passar recebe 429. Os valores estão em `ango.limits` e são aplicados pelo `ClientLimits` (envios) e pelo `DocumentLimits` (aberturas).

## Limpeza

O `DocumentCleanup` corre de hora a hora e apaga os documentos com mais de 24 horas que não estejam a ser usados, como os de um formulário que ficou a meio ou que foram substituídos.

## Mudar de armazenamento

O resto do código só conhece a interface `FileStorage`. Para sair do Firebase, escreva outra classe com os mesmos métodos. Os testes usam uma em memória, o `InMemoryStorage`.
