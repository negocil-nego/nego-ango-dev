import 'models/models.dart';

/// O que um campo mostra, conforme o que já foi preenchido nos outros.
class FieldState {
  const FieldState({
    required this.ready,
    required this.options,
    this.waitingFor,
  });

  /// Falso enquanto o campo de que depende estiver por preencher.
  final bool ready;

  /// Nome do campo de que depende.
  final String? waitingFor;

  /// Opções a mostrar. Num switch, são as da opção escolhida no campo de que depende.
  final List<FieldOption> options;
}

/// O estado de cada campo, pelo seu id. [valueOf] devolve o que está escrito num campo.
Map<String, FieldState> fieldStates(
  ServiceForm form,
  String Function(FormFieldInfo field) valueOf,
) {
  final states = <String, FieldState>{};
  final names = {for (final field in form.fields) field.id: field.name};
  final filled = <String>{};
  final chosen = <String, FieldOption>{};

  // Um campo só depende de campos anteriores, por isso basta percorrer a lista uma vez.
  for (final field in form.fields) {
    final parentId = field.dependenceFormId;
    final ready = parentId == null || filled.contains(parentId);
    final options = _optionsOf(field, chosen[parentId]);
    states[field.id] = FieldState(
      ready: ready,
      waitingFor: names[parentId],
      options: options,
    );

    final value = valueOf(field).trim();
    if (!ready || value.isEmpty) continue;
    if (!field.type.isChoice) {
      filled.add(field.id);
      continue;
    }
    final option = options.where((item) => item.value == value).firstOrNull;
    if (option != null) {
      filled.add(field.id);
      chosen[field.id] = option;
    }
  }
  return states;
}

List<FieldOption> _optionsOf(FormFieldInfo field, FieldOption? chosen) {
  if (field.type == FieldType.select) return field.options;
  if (field.type != FieldType.dependentSelect || chosen == null) {
    return const [];
  }
  // As opções antigas não têm id. Nessas, vale o valor.
  final reference = chosen.id ?? chosen.value;
  return field.switchCases
          .where((item) => item.optionId == reference)
          .firstOrNull
          ?.options ??
      const [];
}
