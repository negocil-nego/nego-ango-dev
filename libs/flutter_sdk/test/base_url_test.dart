import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';
import 'package:nego_ango_flutter/src/client/base_url.dart';

void main() {
  Future<List<String>> urlsFor(Object? chosen, {String? baseUrl}) async {
    final urls = <String>[];
    final client = NegoAngoClient(
      projectId: 'p1',
      apiKey: 'chave',
      apiPassword: 'senha',
      baseUrl: baseUrl,
      httpClient: MockClient((request) async {
        urls.add('${request.url}');
        final backend = request.url.path.endsWith('/backend');
        return http.Response(
          jsonEncode(
            backend
                ? {'baseUrl': chosen}
                : {'id': 'p1', 'name': 'Loja', 'groups': <Object>[]},
          ),
          200,
        );
      }),
    );
    await client.getProject();
    await client.getProject();
    return urls;
  }

  const path = '/api/public/projects/p1';

  test('sem baseUrl, pergunta uma vez e usa o backend do projecto', () async {
    expect(await urlsFor('https://outro.test/'), [
      '$platformUrl$path/backend',
      'https://outro.test$path',
      'https://outro.test$path',
    ]);
  });

  test('usa a plataforma quando o projecto não escolheu outro', () async {
    expect((await urlsFor(null)).last, '$platformUrl$path');
  });

  test('o baseUrl do código tem prioridade', () async {
    expect(
      (await urlsFor(null, baseUrl: 'https://meu.test/')).first,
      'https://meu.test$path',
    );
  });
}
