export const install = `flutter pub add nego_ango_flutter material_ui`;

export const use = `import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

Future<void> pagar(BuildContext context) async {
  final submission = await showNegoAngoFlow(
    context,
    projectId: '...',
    apiKey: '...',
    apiPassword: '...',
    baseUrl: 'https://endereco-do-backend',
  );

  if (submission != null) {
    debugPrint('Submetido: \${submission.submissionId}');
  }
}`;

export const modes = `showNegoAngoFlow(
  context,
  // Claro por omissão. ThemeMode.dark é sempre escuro.
  themeMode: ThemeMode.system,
  projectId: '...',
  apiKey: '...',
  apiPassword: '...',
  baseUrl: 'https://endereco-do-backend',
);`;

export const colors = `final claro = NegoAngoTheme.from(
  NegoAngoTheme.lightColors.copyWith(
    primary: const Color(0xFF0F766E),
    onPrimary: const Color(0xFFFFFFFF),
    secondary: const Color(0xFF0F766E),
  ),
);

final escuro = NegoAngoTheme.from(
  NegoAngoTheme.darkColors.copyWith(
    primary: const Color(0xFF2DD4BF),
    secondary: const Color(0xFF2DD4BF),
  ),
);

showNegoAngoFlow(
  context,
  theme: claro,
  darkTheme: escuro,
  themeMode: ThemeMode.system,
  projectId: '...',
  apiKey: '...',
  apiPassword: '...',
  baseUrl: 'https://endereco-do-backend',
);`;

export const components = `final tema = NegoAngoTheme.light.copyWith(
  // Botão "Enviar" redondo.
  filledButtonTheme: FilledButtonThemeData(
    style: NegoAngoTheme.light.filledButtonTheme.style!.copyWith(
      shape: const WidgetStatePropertyAll(StadiumBorder()),
    ),
  ),
  // Cartões sem contorno e com cantos maiores.
  cardTheme: NegoAngoTheme.light.cardTheme.copyWith(
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(20),
    ),
  ),
);`;

export const appTheme = `showNegoAngoFlow(
  context,
  theme: Theme.of(context),
  projectId: '...',
  apiKey: '...',
  apiPassword: '...',
  baseUrl: 'https://endereco-do-backend',
);`;
