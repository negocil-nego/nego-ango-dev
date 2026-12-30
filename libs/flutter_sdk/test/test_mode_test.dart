import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

void main() {
  testWidgets(
    'em modo de teste, o formulário abre mas não se consegue enviar',
    (tester) async {
      var posts = 0;
      await pumpFlow(tester, (request) async {
        if (request.method == 'POST') posts++;
        return json({
          'id': 'p1',
          'name': 'Loja',
          'groups': [
            {
              'id': 'g1',
              'name': 'Serviços públicos',
              'services': [
                {
                  'id': 'ande',
                  'name': 'Ande',
                  'testMode': true,
                  'forms': [
                    {
                      'id': 'rupe',
                      'name': 'Por RUPE',
                      'fields': [field('RUPE', 'text')],
                    },
                  ],
                },
              ],
            },
          ],
        });
      });
      await tester.tap(find.text('Ande'));
      await tester.pumpAndSettle();
      await tester.enterText(find.byType(TextField), '1');

      expect(find.textContaining('modo de teste'), findsOneWidget);
      final button = tester.widget<FilledButton>(find.byType(FilledButton));
      expect(button.onPressed, isNull);
      await tester.tap(find.text('Enviar'), warnIfMissed: false);
      await tester.pumpAndSettle();
      expect(posts, 0);
    },
  );
}
