import '../models/models.dart';

enum NegoAngoErrorCode {
  invalidCredentials,
  notFound,
  rateLimited,
  invalidSubmission,
  testMode,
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

/// Traduz a resposta do backend para um erro com código e mensagem.
NegoAngoException toError(int status, Object? body) {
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
    case 409:
      return const NegoAngoException(
        NegoAngoErrorCode.testMode,
        'Este serviço está em modo de teste e ainda não aceita pedidos.',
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
