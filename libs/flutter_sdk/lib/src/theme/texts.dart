import 'package:material_ui/material_ui.dart';

/// As letras de cada parte das telas.
TextTheme textTheme(ColorScheme colors) {
  return TextTheme(
    // Título de cada tela.
    titleLarge: TextStyle(
      color: colors.onSurface,
      fontSize: 22,
      fontWeight: FontWeight.w600,
    ),
    // Nome de cada grupo.
    titleMedium: TextStyle(
      color: colors.onSurfaceVariant,
      fontSize: 16,
      fontWeight: FontWeight.w400,
    ),
    // Nome de cada campo.
    titleSmall: TextStyle(
      color: colors.onSurface,
      fontSize: 15,
      fontWeight: FontWeight.w500,
    ),
    // Texto escrito nos campos e nas opções.
    bodyLarge: TextStyle(color: colors.onSurface, fontSize: 16),
    // Nome dos serviços e explicações.
    bodyMedium: TextStyle(color: colors.onSurface, fontSize: 15, height: 1.3),
  );
}
