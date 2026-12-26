import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'models.dart';

enum NegoAngoErrorCode {
  invalidCredentials,
  notFound,
  rateLimited,
  invalidSubmission,
  network,
  server,
}

class NegoAngoException implements Exception {
  const NegoAngoException(
    this.code,
    this.message, {
    this.fieldErrors = const {},
  });

  final NegoAngoErrorCode code;

  /// Texto em português, pronto a mostrar.
  final String message;

  /// Mensagens por campo, quando o backend recusa os valores.
  final Map<String, String> fieldErrors;

  @override
  String toString() => 'NegoAngoException(${code.name}): $message';
}

/// Os dois pedidos que o SDK faz ao backend. Use-o para criar uma interface própria.
class NegoAngoClient {
  NegoAngoClient({
    required this.projectId,
    required this.apiKey,
    required this.apiPassword,
    required String baseUrl,
    this.timeout = const Duration(seconds: 15),
    http.Client? httpClient,
  }) : baseUrl = baseUrl.replaceFirst(RegExp(r'/+$'), ''),
       _http = httpClient ?? http.Client();

  final String projectId;
  final String apiKey;

  /// Senha gerada com a chave do projecto. Nunca a senha da sua conta.
  final String apiPassword;

  /// Endereço do backend da plataforma.
  final String baseUrl;
  final Duration timeout;
  final http.Client _http;

  Future<Project> getProject() => _request('GET', '', Project.fromJson);

  /// Repetir o envio com a mesma [idempotencyKey] não regista a submissão duas vezes.
  Future<Submission> submit({
    required String serviceId,
    required String formId,
    required Map<String, String> values,
    required String idempotencyKey,
    Map<String, String> metadata = const {},
  }) => _request(
    'POST',
    '/submissions',
    (json) => Submission(json['submissionId'] as String),
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: jsonEncode({
      'serviceId': serviceId,
      'formId': formId,
      'values': values,
      'metadata': metadata,
    }),
  );

  void close() => _http.close();

  Future<T> _request<T>(
    String method,
    String path,
    T Function(Json) parse, {
    Map<String, String> headers = const {},
    String? body,
  }) async {
    final project = Uri.encodeComponent(projectId);
    final request =
        http.Request(
            method,
            Uri.parse('$baseUrl/api/public/projects/$project$path'),
          )
          ..headers.addAll({
            ...headers,
            'X-Api-Key': apiKey,
            'X-Api-Password': apiPassword,
          });
    if (body != null) request.body = body;

    final http.Response response;
    try {
      response = await _http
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
    if (response.statusCode >= 400) throw _toError(response.statusCode, json);
    try {
      return parse(json as Json);
    } on TypeError {
      throw const NegoAngoException(
        NegoAngoErrorCode.server,
        'O serviço devolveu uma resposta inesperada.',
      );
    }
  }
}

NegoAngoException _toError(int status, Object? body) {
  switch (status) {
    case 401 || 403:
      return const NegoAngoException(
        NegoAngoErrorCode.invalidCredentials,
        'As credenciais do projecto não são válidas.',
      );
    case 404:
      return const NegoAngoException(
        NegoAngoErrorCode.notFound,
        'O projecto não existe ou não está publicado.',
      );
    case 429:
      return const NegoAngoException(
        NegoAngoErrorCode.rateLimited,
        'Demasiados pedidos. Aguarde um minuto.',
      );
    case 400 || 422:
      final errors = body is Json ? body['fieldErrors'] : null;
      return NegoAngoException(
        NegoAngoErrorCode.invalidSubmission,
        'Verifique os dados do formulário.',
        fieldErrors: {
          if (errors is Json)
            for (final MapEntry(:key, :value) in errors.entries)
              if (value is String) key: value,
        },
      );
    default:
      return const NegoAngoException(
        NegoAngoErrorCode.server,
        'O serviço está indisponível. Tente novamente.',
      );
  }
}
