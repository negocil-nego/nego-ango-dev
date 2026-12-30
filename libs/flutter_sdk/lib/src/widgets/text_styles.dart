import 'package:material_ui/material_ui.dart';

/// Explicações e ajudas, num tom mais leve.
TextStyle? mutedText(BuildContext context) {
  final theme = Theme.of(context);
  return theme.textTheme.bodyMedium?.copyWith(
    color: theme.colorScheme.onSurfaceVariant,
  );
}

/// Margens do conteúdo, com espaço para a barra de gestos do telemóvel.
EdgeInsets sheetPadding(BuildContext context) => EdgeInsets.fromLTRB(
  20,
  28,
  20,
  28 + MediaQuery.viewPaddingOf(context).bottom,
);
