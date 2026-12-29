## 0.2.0

- Um campo com `dependenceFormId` fica bloqueado até se preencher o campo de que depende. Enquanto está bloqueado, não dá erro e não é enviado.
- Novo tipo de campo `switch` (`FieldType.dependentSelect`): uma lista cujas opções mudam com a escolha feita no campo de que depende. Uma escolha que deixe de existir é limpa.
- Novo na API: `SwitchCase`, `FieldOption.id`, `FormFieldInfo.dependenceFormId` e `FormFieldInfo.switchCases`.
- O cabeçalho do bottom sheet mostra o logótipo e o nome da plataforma, Ovikele, por baixo do nome do projecto.
- **Obriga a mudar código:** um `switch` exaustivo sobre `FieldType` tem de tratar o valor novo, `FieldType.dependentSelect`.

## 0.1.0

- Primeira versão: `showNegoAngoFlow` abre os serviços do projecto num bottom sheet.
