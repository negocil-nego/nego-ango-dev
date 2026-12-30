import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

void main() {
  testWidgets('mostra os serviços por grupo e envia o formulário', (
    tester,
  ) async {
    final requests = <http.Request>[];
    Submission? submission;
    await pumpFlow(tester, (request) async {
      requests.add(request);
      return request.method == 'GET'
          ? json(project)
          : json({'submissionId': 's1'}, 201);
    }, onSubmitted: (value) => submission = value);

    expect(find.text('Serviços públicos'), findsOneWidget);
    expect(find.text('Vazio'), findsNothing);
    expect(
      requests.single.url.toString(),
      'https://api.test/api/public/projects/p1',
    );
    expect(requests.single.headers, containsPair('X-Api-Password', 'senha'));

    await tester.tap(find.text('Ande'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).first, '999');
    await tester.enterText(find.byType(TextField).last, '1500,50');
    await tester.tap(find.text('Enviar'));
    await tester.pumpAndSettle();

    expect(find.text('Pedido enviado'), findsOneWidget);
    expect(submission?.submissionId, 's1');
    expect(jsonDecode(requests.last.body), {
      'serviceId': 'ande',
      'formId': 'ref',
      'values': {'Referência': '999', 'Valor': '1500.50'},
      'metadata': <String, String>{},
    });
  });

  testWidgets('repetir um envio falhado usa a mesma chave', (tester) async {
    final keys = <String?>[];
    await pumpFlow(tester, (request) async {
      if (request.method == 'GET') return json(project);
      keys.add(request.headers['Idempotency-Key']);
      return json({}, 503);
    });
    await tester.tap(find.text('Ande'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Por RUPE'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), '1');
    for (var i = 0; i < 2; i++) {
      await tester.tap(find.text('Enviar'));
      await tester.pumpAndSettle();
    }
    expect(keys, hasLength(2));
    expect(keys.toSet(), hasLength(1));

    await tester.enterText(find.byType(TextField), '2');
    await tester.tap(find.text('Enviar'));
    await tester.pumpAndSettle();
    expect(keys.toSet(), hasLength(2));
  });
}
