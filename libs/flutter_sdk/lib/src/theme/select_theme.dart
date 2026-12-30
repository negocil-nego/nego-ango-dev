import 'package:material_ui/material_ui.dart';

import 'theme.dart';

/// Escolhe um dos dois temas, conforme o modo.
ThemeData selectTheme(
  BuildContext context, {
  required ThemeMode mode,
  ThemeData? theme,
  ThemeData? darkTheme,
}) {
  final dark = switch (mode) {
    ThemeMode.light => false,
    ThemeMode.dark => true,
    ThemeMode.system =>
      MediaQuery.platformBrightnessOf(context) == Brightness.dark,
  };
  return dark ? darkTheme ?? NegoAngoTheme.dark : theme ?? NegoAngoTheme.light;
}
