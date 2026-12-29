import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/cards.dart';
import '../widgets/text_styles.dart';

/// Um campo do formulário: nome, controlo, ajuda e erro.
class FormFieldView extends StatelessWidget {
  const FormFieldView({
    super.key,
    required this.field,
    required this.controller,
    required this.enabled,
    required this.onChanged,
    this.error,
  });

  final FormFieldInfo field;
  final TextEditingController controller;
  final bool enabled;
  final VoidCallback onChanged;
  final String? error;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final label = field.required ? field.name : '${field.name} (opcional)';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(child: Text(label, style: theme.textTheme.titleSmall)),
        const SizedBox(height: 8),
        if (field.type == FieldType.select) ...[
          Semantics(container: true, label: label, child: _options()),
          if (error != null)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(
                error!,
                style: TextStyle(color: theme.colorScheme.error, fontSize: 13),
              ),
            ),
        ] else
          Semantics(label: label, child: _input()),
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

  Widget _options() => Column(
    spacing: 10,
    children: [
      for (final option in field.options)
        RadioCard(
          label: option.label,
          selected: controller.text == option.value,
          onTap: enabled
              ? () {
                  controller.text = option.value;
                  onChanged();
                }
              : null,
        ),
    ],
  );

  Widget _input() {
    return TextField(
      controller: controller,
      enabled: enabled,
      onChanged: (_) => onChanged(),
      autocorrect: false,
      textInputAction: TextInputAction.next,
      keyboardType: field.type == FieldType.text
          ? TextInputType.text
          : TextInputType.numberWithOptions(
              decimal: true,
              signed: field.type == FieldType.number,
            ),
      decoration: InputDecoration(errorText: error, errorMaxLines: 3),
    );
  }
}
