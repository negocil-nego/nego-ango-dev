import 'package:material_ui/material_ui.dart';

import '../models/models.dart';

/// Caixa de texto, com o teclado certo para o tipo do campo.
class FieldInput extends StatelessWidget {
  const FieldInput({
    super.key,
    required this.field,
    required this.waiting,
    required this.controller,
    required this.enabled,
    required this.onChanged,
    this.error,
  });

  final FormFieldInfo field;

  /// O que falta preencher antes deste campo. Null quando já se pode escrever.
  final String? waiting;
  final TextEditingController controller;
  final bool enabled;
  final VoidCallback onChanged;
  final String? error;

  @override
  Widget build(BuildContext context) => TextField(
    controller: controller,
    enabled: enabled && waiting == null,
    onChanged: (_) => onChanged(),
    autocorrect: false,
    textInputAction: TextInputAction.next,
    keyboardType: field.type == FieldType.text
        ? TextInputType.text
        : TextInputType.numberWithOptions(
            decimal: true,
            signed: field.type == FieldType.number,
          ),
    decoration: InputDecoration(
      hintText: waiting,
      errorText: error,
      errorMaxLines: 3,
    ),
  );
}
