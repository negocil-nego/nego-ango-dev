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

O `ServiceContract` liga uma conta a um serviço e ao documento que prova o contrato. O serviço está em modo de teste pelo menos até um administrador aprovar esse documento.

A verificação está no `ContractService.authorized`: do `projectId` chega ao dono do projecto, e do dono aos contratos aprovados. Por ser por conta, um contrato aprovado vale em todos os projectos dela.

Não precisam de contrato:

- os serviços que o próprio utilizador criou;
- os projectos de administradores.

## Aprovação do projecto

Além do contrato, o próprio projecto tem de estar aprovado (`ProjectReview`, em `common/project`). Enquanto não estiver, todos os seus serviços ficam em modo de teste. As duas condições juntam-se no `SubmissionService.authorized`.

| Estado | Como se chega lá |
| --- | --- |
| `DRAFT` | O projecto nunca foi publicado |
| `IN_REVIEW` | Primeira publicação, ou publicação depois de uma recusa |
| `APPROVED` | O administrador aprovou. Publicar de novo mantém a aprovação. Os projectos de administradores ficam logo aqui |
| `REJECTED` | O administrador recusou ou retirou a aprovação, com um motivo |

A migração `V14` pôs em `IN_REVIEW` os projectos já publicados, excepto os que já podiam ter serviços a funcionar, que ficaram `APPROVED`.

## Análise dos documentos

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
