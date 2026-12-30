import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';

import 'support/dependent_project.dart';
import 'support/pump_flow.dart';

void main() {
  bool canWrite(WidgetTester tester) =>
      tester.widget<TextField>(find.byType(TextField)).enabled!;

  Future<void> tap(WidgetTester tester, String text) async {
    await tester.ensureVisible(find.text(text));
    await tester.tap(find.text(text));
    await tester.pumpAndSettle();
  }

  testWidgets('só deixa preencher um campo depois daquele de que depende', (
    tester,
  ) async {
    await pumpFlow(tester, (_) async => json(dependentProject));
    await tap(tester, 'Angoplay');
    expect(find.text('Preencha primeiro “Serviços”'), findsOneWidget);
    expect(canWrite(tester), isFalse);
    await tap(tester, 'Enviar');
    expect(find.text('Preencha este campo.'), findsOneWidget);

    await tap(tester, 'FIBRA');
    expect(find.text('Preencha primeiro “Serviços”'), findsNothing);
    expect(canWrite(tester), isFalse);
    await tap(tester, '10MB');
    expect(canWrite(tester), isTrue);
  });

  testWidgets('muda as opções do switch e envia a escolha certa', (
    tester,
  ) async {
    final requests = <http.Request>[];
    await pumpFlow(tester, (request) async {
      requests.add(request);
      return request.method == 'GET'
          ? json(dependentProject)
          : json({'submissionId': 's1'}, 201);
    });
    await tap(tester, 'Angoplay');
    await tap(tester, 'FIBRA');
    await tap(tester, '10MB');
    await tap(tester, 'LINK');
    expect(find.text('10MB'), findsNothing);
    expect(canWrite(tester), isFalse);

    await tap(tester, '6MB');
    await tester.enterText(find.byType(TextField), '123');
    await tap(tester, 'Enviar');
    expect(find.text('Pedido enviado'), findsOneWidget);
    expect((jsonDecode(requests.last.body) as Map)['values'], {
      'Serviços': 'LINK',
      'Operação': '6MB',
      'Referência': '123',
    });
  });
}
