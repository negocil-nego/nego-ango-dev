import 'package:material_ui/material_ui.dart';

final shape = RoundedRectangleBorder(borderRadius: BorderRadius.circular(12));
const buttonText = TextStyle(fontSize: 16, fontWeight: FontWeight.w600);

/// Serviços e opções.
CardThemeData cardTheme(ColorScheme colors) {
  return CardThemeData(
    color: colors.surfaceContainer,
    shape: shape.copyWith(
      side: BorderSide(color: colors.outlineVariant, width: 1.5),
    ),
  );
}

/// Botão "Enviar".
FilledButtonThemeData filledButtonTheme(ColorScheme colors) {
  return FilledButtonThemeData(
    style: FilledButton.styleFrom(
      backgroundColor: colors.primary,
      foregroundColor: colors.onPrimary,
      minimumSize: const Size(0, 54),
      shape: shape,
      textStyle: buttonText,
    ),
  );
}

/// Botões "Tentar novamente" e "Fazer outro pedido".
OutlinedButtonThemeData outlinedButtonTheme(ColorScheme colors) {
  return OutlinedButtonThemeData(
    style: OutlinedButton.styleFrom(
      foregroundColor: colors.onSurface,
      minimumSize: const Size(220, 52),
      side: BorderSide(color: colors.secondary, width: 1.5),
      shape: shape,
      textStyle: buttonText,
    ),
  );
}
