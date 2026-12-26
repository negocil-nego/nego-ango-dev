import 'dart:convert';

import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';
import 'package:nego_ango_flutter/src/validation.dart';

Map<String, Object?> field(String key, String type, {bool required = true}) => {
  'id': key,
  'name': key,
  'key': key,
  'type': type,
  'required': required,
};

final project = {
  'id': 'p1',
  'name': 'Loja',
  'groups': [
    {
      'id': 'g1',
      'name': 'Serviços públicos',
      'services': [
        {
          'id': 'ende',
          'name': 'Ende',
          'forms': [
            {
              'id': 'ref',
              'name': 'Por referência',
              'fields': [field('Referência', 'text'), field('Valor', 'amount')],
            },
            {
              'id': 'rupe',
              'name': 'Por RUPE',
              'fields': [field('RUPE', 'text')],
            },
          ],
        },
      ],
    },
    {'id': 'g2', 'name': 'Vazio', 'services': <Object>[]},
  ],
};

http.Response json(Object body, [int status = 200]) =>
    http.Response.bytes(utf8.encode(jsonEncode(body)), status);

Future<void> pumpFlow(
  WidgetTester tester,
  MockClientHandler handler, {
  ValueChanged<Submission>? onSubmitted,
  ValueChanged<NegoAngoException>? onError,
}) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    MaterialApp(
      home: NegoAngoFlow(
        client: NegoAngoClient(
          projectId: 'p1',
          apiKey: 'chave',
          apiPassword: 'senha',
          baseUrl: 'https://api.test/',
          httpClient: MockClient(handler),
        ),
        onSubmitted: onSubmitted,
        onError: onError,
      ),
    ),
  );
  await tester.pumpAndSettle();
}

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

    await tester.tap(find.text('Ende'));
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

    await tester.tap(find.text('Ende'));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).first, '999');
    await tester.enterText(find.byType(TextField).last, '1500,50');
    await tester.tap(find.text('Enviar'));
    await tester.pumpAndSettle();

    expect(find.text('Pedido enviado'), findsOneWidget);
    expect(submission?.submissionId, 's1');
    expect(jsonDecode(requests.last.body), {
      'serviceId': 'ende',
      'formId': 'ref',
      'values': {'Referência': '999', 'Valor': '1500.50'},
      'metadata': <String, String>{},
    });
  });

  testWidgets('troca de formulário e valida antes de enviar', (tester) async {
    var posts = 0;
    await pumpFlow(tester, (request) async {
      if (request.method == 'POST') posts++;
      return json(project);
    });
    await tester.tap(find.text('Ende'));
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

  testWidgets('repetir um envio falhado usa a mesma chave', (tester) async {
    final keys = <String?>[];
    await pumpFlow(tester, (request) async {
      if (request.method == 'GET') return json(project);
      keys.add(request.headers['Idempotency-Key']);
      return json({}, 503);
    });
    await tester.tap(find.text('Ende'));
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
    expect(find.text('Ende'), findsOneWidget);
  });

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
      return Theme.of(tester.element(find.text('Ende')));
    }

    tester.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
    addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
    expect((await themeOf()).brightness, Brightness.light);
    expect((await themeOf(mode: ThemeMode.dark)).brightness, Brightness.dark);
    expect((await themeOf(mode: ThemeMode.system)).brightness, Brightness.dark);

    // O tema de uma aplicação, sem nada próprio do SDK.
    final app = ThemeData(colorSchemeSeed: Colors.teal);
    expect((await themeOf(theme: app)).colorScheme, app.colorScheme);
    await tester.tap(find.text('Ende'));
    await tester.pumpAndSettle();
    expect(find.text('Enviar'), findsOneWidget);
  });

  test('valida números e valores', () {
    final amount = FormFieldInfo.fromJson(field('v', 'amount'));
    final optional = FormFieldInfo.fromJson(
      field('n', 'number', required: false),
    );
    expect(validateField(amount, '1 500,50'), isNull);
    expect(validateField(amount, '1.500,00'), isNotNull);
    expect(validateField(amount, '0'), isNotNull);
    expect(validateField(optional, ''), isNull);
    expect(validateField(optional, '-2'), isNull);
    expect(validateField(optional, 'x'), isNotNull);
  });
}
