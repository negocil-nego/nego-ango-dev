import 'package:material_ui/material_ui.dart';

/// Os temas das telas. São `ThemeData` normais do Flutter.
///
/// Para mudar as cores, use [from] com um `ColorScheme`. Para mudar um componente, use o
/// `copyWith` do `ThemeData`. Também pode passar o tema da sua aplicação.
abstract final class NegoAngoTheme {
  static const lightColors = ColorScheme.light(
    primary: Color(0xFFF5C400),
    onPrimary: Color(0xFF141518),
    secondary: Color(0xFFC48800),
    onSecondary: Color(0xFF141518),
    surface: Color(0xFFFFFFFF),
    surfaceContainer: Color(0xFFF3F5F9),
    onSurface: Color(0xFF141518),
    onSurfaceVariant: Color(0xFF565D69),
    outlineVariant: Color(0xFFD9DEE7),
    inverseSurface: Color(0xFF141518),
    onInverseSurface: Color(0xFFFFFFFF),
    error: Color(0xFFB91C1C),
  );

  static const darkColors = ColorScheme.dark(
    primary: Color(0xFFF5C400),
    onPrimary: Color(0xFF141518),
    secondary: Color(0xFFF5C400),
    onSecondary: Color(0xFF141518),
    surface: Color(0xFF0E0F12),
    surfaceContainer: Color(0xFF1B1D22),
    onSurface: Color(0xFFF8F9FB),
    onSurfaceVariant: Color(0xFFA7ABB3),
    outlineVariant: Color(0xFF33373F),
    inverseSurface: Color(0xFF23262C),
    onInverseSurface: Color(0xFFFFFFFF),
    error: Color(0xFFFF9C8F),
  );

  static final ThemeData light = from(lightColors);
  static final ThemeData dark = from(darkColors);

  /// Cria um tema a partir das cores. Cada componente vai buscar a sua cor ao [colors].
  static ThemeData from(ColorScheme colors) {
    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(12),
    );
    const buttonText = TextStyle(fontSize: 16, fontWeight: FontWeight.w600);
    OutlineInputBorder border(Color color) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(12),
      borderSide: BorderSide(color: color, width: 1.5),
    );

    return ThemeData(
      colorScheme: colors,
      // Cabeçalho do bottom sheet.
      appBarTheme: AppBarTheme(
        backgroundColor: colors.inverseSurface,
        foregroundColor: colors.onInverseSurface,
      ),
      // Serviços e opções.
      cardTheme: CardThemeData(
        color: colors.surfaceContainer,
        shape: shape.copyWith(
          side: BorderSide(color: colors.outlineVariant, width: 1.5),
        ),
      ),
      // Botão "Enviar".
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: colors.primary,
          foregroundColor: colors.onPrimary,
          minimumSize: const Size(0, 54),
          shape: shape,
          textStyle: buttonText,
        ),
      ),
      // Botões "Tentar novamente" e "Fazer outro pedido".
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: colors.onSurface,
          minimumSize: const Size(220, 52),
          side: BorderSide(color: colors.secondary, width: 1.5),
          shape: shape,
          textStyle: buttonText,
        ),
      ),
      // Campos dos formulários.
      inputDecorationTheme: InputDecorationThemeData(
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 18,
        ),
        enabledBorder: border(colors.outlineVariant),
        disabledBorder: border(colors.outlineVariant),
        focusedBorder: border(colors.secondary),
        errorBorder: border(colors.error),
        focusedErrorBorder: border(colors.error),
      ),
      textSelectionTheme: TextSelectionThemeData(cursorColor: colors.secondary),
      textTheme: TextTheme(
        // Título de cada tela.
        titleLarge: TextStyle(
          color: colors.onSurface,
          fontSize: 22,
          fontWeight: FontWeight.w600,
        ),
        // Nome de cada grupo.
        titleMedium: TextStyle(
          color: colors.onSurface,
          fontSize: 18,
          fontWeight: FontWeight.w600,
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
        bodyMedium: TextStyle(
          color: colors.onSurface,
          fontSize: 15,
          height: 1.3,
        ),
      ),
    );
  }
}
