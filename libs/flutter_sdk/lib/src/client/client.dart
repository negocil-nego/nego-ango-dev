import 'dart:convert';

import 'package:http/http.dart' as http;

import '../models/models.dart';
import 'send.dart';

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
  }) {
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
    return send(_http, request, timeout, parse);
  }
}
