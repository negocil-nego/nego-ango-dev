import 'package:material_ui/material_ui.dart';

import '../dependence.dart';
import '../models/models.dart';
import '../widgets/text_styles.dart';
import 'field_input.dart';
import 'field_options.dart';

/// Um campo do formulário: nome, controlo, ajuda e erro.
class FormFieldView extends StatelessWidget {
  const FormFieldView({
    super.key,
    required this.field,
    required this.state,
    required this.controller,
    required this.enabled,
    required this.onChanged,
    this.error,
  });

  final FormFieldInfo field;
  final FieldState state;
  final TextEditingController controller;
  final bool enabled;
  final VoidCallback onChanged;
  final String? error;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    // Um campo à espera de outro não mostra erros, porque ainda não se pode corrigir.
    final error = state.ready ? this.error : null;
    final waiting = state.ready
        ? null
        : 'Preencha primeiro “${state.waitingFor}”';
    final label = field.required ? field.name : '${field.name} (opcional)';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(child: Text(label, style: theme.textTheme.titleSmall)),
        const SizedBox(height: 8),
        if (field.type.isChoice) ...[
          Semantics(
            container: true,
            label: label,
            child: FieldOptions(
              options: state.options,
              waiting: waiting,
              controller: controller,
              enabled: enabled,
              onChanged: onChanged,
            ),
          ),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(
                error,
                style: TextStyle(color: theme.colorScheme.error, fontSize: 13),
              ),
            ),
        ] else
          Semantics(
            label: label,
            child: FieldInput(
              field: field,
              waiting: waiting,
              controller: controller,
              enabled: enabled,
              onChanged: onChanged,
              error: error,
            ),
          ),
        if (field.helpText != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              field.helpText!,
              style: mutedText(context)?.copyWith(fontSize: 13),
            ),
          ),
      ],
    );
  }
}
