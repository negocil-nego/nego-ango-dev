enum FieldType {
  text,
  number,
  amount,
  select,

  /// Uma lista cujas opções mudam com a escolha feita no campo de que depende.
  /// No JSON chama-se "switch", que em Dart é uma palavra reservada.
  dependentSelect;

  /// Um tipo que esta versão não conheça aparece como texto.
  static FieldType parse(Object? name) => name == 'switch'
      ? FieldType.dependentSelect
      : values.asNameMap()[name] ?? FieldType.text;

  /// Escolhe-se de uma lista, em vez de se escrever.
  bool get isChoice => this == select || this == dependentSelect;
}
