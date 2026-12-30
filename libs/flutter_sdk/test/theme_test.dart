import 'package:flutter_test/flutter_test.dart';
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

void main() {
  testWidgets('é claro por omissão e aceita outros temas', (tester) async {
    Future<ThemeData> themeOf({
      ThemeData? theme,
      ThemeMode mode = ThemeMode.light,
    }) async {
      await tester.pumpWidget(
        MaterialApp(
          home: NegoAngoFlow(
            key: UniqueKey(),
            client: NegoAngoClient(
              projectId: 'p1',
              apiKey: 'chave',
              apiPassword: 'senha',
              baseUrl: 'https://api.test',
              httpClient: MockClient((_) async => json(project)),
            ),
            theme: theme,
            themeMode: mode,
          ),
        ),
      );
      await tester.pumpAndSettle();
      return Theme.of(tester.element(find.text('Ande')));
    }

    tester.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
    addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
    expect((await themeOf()).brightness, Brightness.light);
    expect((await themeOf(mode: ThemeMode.dark)).brightness, Brightness.dark);
    expect((await themeOf(mode: ThemeMode.system)).brightness, Brightness.dark);

    // O tema de uma aplicação, sem nada próprio do SDK.
    final app = ThemeData(colorSchemeSeed: Colors.teal);
    expect((await themeOf(theme: app)).colorScheme, app.colorScheme);
    await tester.tap(find.text('Ande'));
    await tester.pumpAndSettle();
    expect(find.text('Enviar'), findsOneWidget);
    expect(find.text('Ovikele'), findsOneWidget);
  });
}
