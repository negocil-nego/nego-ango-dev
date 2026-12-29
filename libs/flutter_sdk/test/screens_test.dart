import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

void main() {
  testWidgets('troca de formulário e valida antes de enviar', (tester) async {
    var posts = 0;
    await pumpFlow(tester, (request) async {
      if (request.method == 'POST') posts++;
      return json(project);
    });
    await tester.tap(find.text('Ande'));
    await tester.pumpAndSettle();
    expect(find.byType(TextField), findsNWidgets(2));

    await tester.tap(find.text('Por RUPE'));
    await tester.pumpAndSettle();
    expect(find.byType(TextField), findsOneWidget);
    await tester.tap(find.text('Enviar'));
    await tester.pumpAndSettle();
    expect(find.text('Preencha este campo.'), findsOneWidget);
    expect(posts, 0);

    await tester.tap(find.text('Voltar'));
    await tester.pumpAndSettle();
    expect(find.text('O que pretende fazer?'), findsOneWidget);
  });

  testWidgets('mostra o erro das credenciais e deixa tentar de novo', (
    tester,
  ) async {
    var status = 401;
    final errors = <NegoAngoErrorCode>[];
    await pumpFlow(
      tester,
      (_) async => json(project, status),
      onError: (error) => errors.add(error.code),
    );
    expect(
      find.text('As credenciais do projecto não são válidas.'),
      findsOneWidget,
    );
    expect(errors, [NegoAngoErrorCode.invalidCredentials]);

    status = 200;
    await tester.tap(find.text('Tentar novamente'));
    await tester.pumpAndSettle();
    expect(find.text('Ande'), findsOneWidget);
  });
}
