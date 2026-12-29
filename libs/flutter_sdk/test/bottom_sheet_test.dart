import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

import 'support/fixtures.dart';
import 'support/pump_flow.dart';

/// Uma aplicação sem Material, como as que usam outro pacote de componentes.
Widget appWithout(WidgetBuilder home) => WidgetsApp(
  color: const Color(0xFFFFFFFF),
  pageRouteBuilder: <T>(settings, builder) => PageRouteBuilder<T>(
    settings: settings,
    pageBuilder: (context, _, _) => builder(context),
  ),
  home: Builder(builder: home),
);

void main() {
  testWidgets('abre num bottom sheet e fecha ao arrastar', (tester) async {
    tester.view.physicalSize = const Size(400, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    var closed = false;
    late BuildContext context;
    await tester.pumpWidget(
      appWithout((value) {
        context = value;
        return const SizedBox();
      }),
    );

    await http.runWithClient(() async {
      showNegoAngoFlow(
        context,
        projectId: 'p1',
        apiKey: 'chave',
        apiPassword: 'senha',
        baseUrl: 'https://api.test',
      ).then((_) => closed = true);
      await tester.pumpAndSettle();
    }, () => MockClient((_) async => json(project)));

    await tester.tap(find.text('Ande'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).first, '999');
    expect(tester.getTopLeft(find.byType(NegoAngoFlow)).dy, closeTo(54, 1));

    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('O que pretende fazer?'), findsOneWidget);

    await tester.fling(find.text('Loja'), const Offset(0, 300), 1500);
    await tester.pumpAndSettle();
    expect(find.byType(NegoAngoFlow), findsNothing);
    expect(closed, isTrue);
  });
}
