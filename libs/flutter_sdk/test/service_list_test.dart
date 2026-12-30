import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

void main() {
  testWidgets('mostra o logótipo em cima e o nome longo numa só linha', (
    tester,
  ) async {
    const longName = 'Empresa Nacional de Distribuição de Electricidade';
    Map<String, Object?> service(String id, String name) => {
      'id': id,
      'name': name,
      'logo': '/logos/$id.png',
      'testMode': false,
      'forms': [
        {
          'id': 'f-$id',
          'name': 'Pedido',
          'fields': [field('Valor', 'amount')],
        },
      ],
    };
    await pumpFlow(
      tester,
      (_) async => json({
        'id': 'p1',
        'name': 'Loja',
        'groups': [
          {
            'id': 'g1',
            'name': 'Serviços públicos',
            'services': [service('a', longName), service('b', 'EPAL')],
          },
        ],
      }),
    );

    final long = tester.getRect(find.text(longName));
    final short = tester.getRect(find.text('EPAL'));
    expect(long.height, short.height);

    final logo = tester.getRect(find.byType(Image).last);
    expect(logo.bottom, lessThan(short.top));
    expect(logo.center.dx, moreOrLessEquals(short.center.dx, epsilon: 1));
  });

  testWidgets('pesquisa os serviços pelo nome ou pelo grupo, sem acentos', (
    tester,
  ) async {
    await pumpFlow(tester, (_) async => json(project));
    Future<void> search(String text) async {
      await tester.enterText(find.byType(TextField), text);
      await tester.pumpAndSettle();
    }

    await search('SERVICOS PUB');
    expect(find.text('Ande'), findsOneWidget);
    await search('zap');
    expect(find.text('Ande'), findsNothing);
    expect(find.text('Nenhum serviço encontrado.'), findsOneWidget);
    await search('and');
    expect(find.text('Ande'), findsOneWidget);
  });
}
