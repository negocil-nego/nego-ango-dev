import '../models/models.dart';

/// O backend da plataforma. Sabe que backend cada projecto escolheu no botão SDKs do editor.
const platformUrl = 'https://nego-ango-dev-backend.onrender.com';

/// Tira as barras do fim. Um endereço vazio conta como não indicado.
String? cleanUrl(String? url) {
  final clean = url?.replaceFirst(RegExp(r'/+$'), '');
  return clean == null || clean.isEmpty ? null : clean;
}

/// Lê a resposta da plataforma. Vazio quer dizer que o projecto usa o backend dela.
String projectBaseUrl(Json json) =>
    cleanUrl(json['baseUrl'] as String?) ?? platformUrl;
