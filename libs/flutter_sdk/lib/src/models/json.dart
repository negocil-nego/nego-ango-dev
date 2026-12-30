typedef Json = Map<String, dynamic>;

/// Lê uma lista do JSON. Sem valor, devolve uma lista vazia.
List<T> listFrom<T>(Object? value, T Function(Json) fromJson) => [
  for (final item in value as List? ?? const []) fromJson(item as Json),
];
