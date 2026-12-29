# project

Os projectos que os utilizadores criam no `web-client`.

## Do desenho ao SDK

1. O editor grava o desenho como `FlowGraph`, no rascunho do projecto. Inclui as posições no ecrã.
2. Ao publicar, o `ProjectService` pede ao `FlowRules` que valide o desenho e o converta em `FlowContent`, que só tem o que os SDKs precisam.
3. O resultado fica numa `FlowVersion`, que nunca muda. Mexer no rascunho não afecta as aplicações até nova publicação.

Só entram na publicação os grupos ligados ao início do fluxo, ordenados de cima para baixo.

## Gravações em simultâneo

Cada gravação indica a `revision` que conhecia. Se outra janela gravou entretanto, o número não coincide e o backend recusa, em vez de apagar o trabalho dessa janela.

## Credenciais

`ApiCredential` guarda a chave e o resumo da senha. A senha só é mostrada quando é criada. Um projecto pode ter várias credenciais, o que permite trocar uma sem parar a aplicação.

O `CredentialService` cria, revoga e confirma credenciais. As rotas estão no `CredentialController`.
