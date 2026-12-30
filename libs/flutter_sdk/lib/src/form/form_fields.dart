import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import 'form_field_view.dart';
import 'form_values.dart';

/// Os campos do formulário escolhido, pela ordem em que foram definidos.
class FormFields extends StatelessWidget {
  const FormFields({
    super.key,
    required this.form,
    required this.values,
    required this.errors,
    required this.enabled,
    required this.onChanged,
  });

  final ServiceForm form;
  final FormValues values;

  /// Mensagem de erro por chave de campo.
  final Map<String, String> errors;
  final bool enabled;
  final ValueChanged<FormFieldInfo> onChanged;

  @override
  Widget build(BuildContext context) {
    final states = values.states(form);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final field in form.fields)
          Padding(
            padding: const EdgeInsets.only(bottom: 20),
            child: FormFieldView(
              key: ValueKey('${form.id}:${field.id}'),
              field: field,
              state: states[field.id]!,
              controller: values.controller(form, field),
              error: errors[field.key],
              enabled: enabled,
              onChanged: () => onChanged(field),
            ),
          ),
      ],
    );
  }
}
