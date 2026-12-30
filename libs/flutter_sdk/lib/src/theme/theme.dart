import 'package:material_ui/material_ui.dart';

import 'buttons.dart' as parts;
import 'colors.dart' as palette;
import 'inputs.dart' as parts;
import 'texts.dart' as parts;

/// Os temas das telas. São `ThemeData` normais do Flutter.
///
/// Para mudar as cores, use [from] com um `ColorScheme`. Para mudar um componente, use o
/// `copyWith` do `ThemeData`. Também pode passar o tema da sua aplicação.
abstract final class NegoAngoTheme {
  static const lightColors = palette.lightColors;
  static const darkColors = palette.darkColors;

  static final ThemeData light = from(lightColors);
  static final ThemeData dark = from(darkColors);

  /// Cria um tema a partir das cores. Cada componente vai buscar a sua cor ao [colors].
  static ThemeData from(ColorScheme colors) {
    return ThemeData(
      colorScheme: colors,
      // Cabeçalho do bottom sheet.
      appBarTheme: AppBarTheme(
        backgroundColor: colors.inverseSurface,
        foregroundColor: colors.onInverseSurface,
      ),
      cardTheme: parts.cardTheme(colors),
      filledButtonTheme: parts.filledButtonTheme(colors),
      outlinedButtonTheme: parts.outlinedButtonTheme(colors),
      inputDecorationTheme: parts.inputTheme(colors),
      textSelectionTheme: TextSelectionThemeData(cursorColor: colors.secondary),
      textTheme: parts.textTheme(colors),
    );
  }
}
