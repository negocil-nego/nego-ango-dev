import 'package:material_ui/material_ui.dart';

/// Campos dos formulários.
InputDecorationThemeData inputTheme(ColorScheme colors) {
  OutlineInputBorder border(Color color) => OutlineInputBorder(
    borderRadius: BorderRadius.circular(12),
    borderSide: BorderSide(color: color, width: 1.5),
  );

  return InputDecorationThemeData(
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
    enabledBorder: border(colors.outlineVariant),
    disabledBorder: border(colors.outlineVariant),
    focusedBorder: border(colors.secondary),
    errorBorder: border(colors.error),
    focusedErrorBorder: border(colors.error),
  );
}
