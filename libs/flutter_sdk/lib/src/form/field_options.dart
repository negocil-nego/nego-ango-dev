import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/cards.dart';
import '../widgets/text_styles.dart';

/// As opções de um campo em que se escolhe, ou o que falta preencher para as ver.
class FieldOptions extends StatelessWidget {
  const FieldOptions({
    super.key,
    required this.options,
    required this.waiting,
    required this.controller,
    required this.enabled,
    required this.onChanged,
  });

  final List<FieldOption> options;

  /// Null quando o campo já se pode preencher.
  final String? waiting;
  final TextEditingController controller;
  final bool enabled;
  final VoidCallback onChanged;

  @override
  Widget build(BuildContext context) {
    final waiting = this.waiting;
    if (waiting != null) return Text(waiting, style: mutedText(context));
    return Column(
      spacing: 10,
      children: [
        for (final option in options)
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
  }
}
