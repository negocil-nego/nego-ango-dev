import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/models.dart';
import 'errors.dart';

/// Envia o pedido e lê a resposta. Tudo o que corre mal sai como [NegoAngoException].
Future<T> send<T>(
  http.Client client,
  http.Request request,
  Duration timeout,
  T Function(Json) parse,
) async {
  final http.Response response;
  try {
    response = await client
        .send(request)
        .then(http.Response.fromStream)
        .timeout(timeout);
  } on Exception {
    throw const NegoAngoException(
      NegoAngoErrorCode.network,
      'Não foi possível contactar o serviço. Verifique a ligação.',
    );
  }

  Object? json;
  try {
    json = jsonDecode(utf8.decode(response.bodyBytes));
  } on FormatException {
    json = null;
  }
  if (response.statusCode >= 400) throw toError(response.statusCode, json);
  try {
    return parse(json as Json);
  } on TypeError {
    throw const NegoAngoException(
      NegoAngoErrorCode.server,
      'O serviço devolveu uma resposta inesperada.',
    );
  }
}
