import 'package:material_ui/material_ui.dart';

import '../dependence.dart';
import '../models/models.dart';
import '../validation.dart';

/// O texto escrito em cada campo. Fica guardado ao trocar de formulário e voltar.
class FormValues {
  final Map<String, TextEditingController> _controllers = {};

  TextEditingController controller(ServiceForm form, FormFieldInfo field) =>
      _controllers.putIfAbsent(
        '${form.id}:${field.id}',
        () => TextEditingController(text: field.value),
      );

  /// O que cada campo mostra neste momento, pelo seu id.
  Map<String, FieldState> states(ServiceForm form) =>
      fieldStates(form, (field) => controller(form, field).text);

  /// Limpa as escolhas de um switch que deixaram de existir e devolve as chaves limpas.
  Set<String> clearStaleChoices(ServiceForm form) {
    final current = states(form);
    final cleared = <String>{};
    for (final field in form.fields) {
      if (field.type != FieldType.dependentSelect) continue;
      final text = controller(form, field);
      if (current[field.id]!.options.any((item) => item.value == text.text)) {
        continue;
      }
      text.text = '';
      cleared.add(field.key);
    }
    return cleared;
  }

  /// Valida os campos e prepara os valores para o envio.
  /// Ignora os que ainda não se podem preencher.
  ({Map<String, String> errors, Map<String, String> values}) check(
    ServiceForm form,
  ) {
    final errors = <String, String>{};
    final values = <String, String>{};
    final current = states(form);
    for (final field in form.fields) {
      final state = current[field.id]!;
      if (!state.ready) continue;
      final raw = controller(form, field).text;
      final message = validateField(field, raw, options: state.options);
      if (message != null) errors[field.key] = message;
      values[field.key] = normalizeValue(field, raw);
    }
    return (errors: errors, values: values);
  }

  void dispose() {
    for (final controller in _controllers.values) {
      controller.dispose();
    }
  }
}
