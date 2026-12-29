import 'package:material_ui/material_ui.dart';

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

  /// Valida todos os campos e prepara os valores para o envio.
  ({Map<String, String> errors, Map<String, String> values}) check(
    ServiceForm form,
  ) {
    final errors = <String, String>{};
    final values = <String, String>{};
    for (final field in form.fields) {
      final raw = controller(form, field).text;
      final message = validateField(field, raw);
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
