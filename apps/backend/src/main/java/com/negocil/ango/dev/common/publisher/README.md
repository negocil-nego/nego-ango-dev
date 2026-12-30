# publisher

Quem publica e que serviços está autorizado a usar. Aqui estão as tabelas e as respostas. Enviar está em `client/publisher` (`ProfileService`, `ContractService`) e aprovar ou recusar em `admin/publisher` (`ProfileReview`, `ContractReview`).

## Dados de quem publica

O `PublisherProfile` é pedido na primeira publicação e serve para todos os projectos da conta.

| | Pessoa | Empresa |
| --- | --- | --- |
| Contactos | Nome, email, telefone | Nome, email, telefone |
| Documentos | BI | Alvará comercial |
| Conformidade de dívida na AGT | Só com actividade comercial | Sempre |

Publicar exige que os dados tenham sido enviados e não estejam recusados. Não espera pela aprovação.

## Contratos e modo de teste

O `ServiceContract` liga uma conta a um serviço e ao documento que prova o contrato. O serviço está em modo de teste até um administrador aprovar esse documento.

A verificação está no `ContractService.authorized`: do `projectId` chega ao dono do projecto, e do dono aos contratos aprovados. Por ser por conta, um contrato aprovado vale em todos os projectos dela.

Não precisam de contrato:

- os serviços que o próprio utilizador criou;
- os projectos de administradores.

## Análise

1. Enviar um documento novo põe o pedido outra vez em análise, mesmo que o anterior estivesse aprovado.
2. O administrador aprova ou recusa, com um motivo. Também pode retirar uma aprovação já dada.
3. A decisão leva a `revision` que o administrador viu. Se o utilizador trocou o documento entretanto, a resposta é 409 e nada é aprovado sem ser visto.

## Rotas

| Rota | Para que serve |
| --- | --- |
| `GET`, `PUT /api/client/profile` | Os dados de quem publica |
| `GET /api/client/contracts` | Contratos da conta |
| `PUT /api/client/contracts/{serviceId}` | Enviar o documento de um serviço |
| `/api/admin/contracts` e `/api/admin/profiles` | Listar, aprovar e recusar |

Todas juntas têm um limite de 120 pedidos por minuto e por conta.
