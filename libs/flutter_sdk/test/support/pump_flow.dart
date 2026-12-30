import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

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
