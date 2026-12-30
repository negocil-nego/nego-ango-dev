import 'models/models.dart';

final _number = RegExp(r'^-?\d+(\.\d+)?$');
final _amount = RegExp(r'^\d+(\.\d{1,2})?$');

/// Aceita vírgula ou ponto como separador decimal e devolve o valor com ponto.
String normalizeValue(FormFieldInfo field, String raw) {
  final value = raw.trim();
  return switch (field.type) {
    FieldType.number || FieldType.amount =>
      value.replaceAll(RegExp(r'\s'), '').replaceFirst(',', '.'),
    _ => value,
  };
}

/// Devolve a mensagem de erro, ou null quando o valor serve.
///
/// [options] são as opções visíveis. Só é preciso indicá-las num switch.
String? validateField(
  FormFieldInfo field,
  String raw, {
  List<FieldOption>? options,
}) {
  final value = normalizeValue(field, raw);
  if (value.isEmpty) return field.required ? 'Preencha este campo.' : null;

  final valid = switch (field.type) {
    FieldType.text => true,
    FieldType.number => _number.hasMatch(value),
    FieldType.amount => _amount.hasMatch(value) && double.parse(value) > 0,
    FieldType.select || FieldType.dependentSelect =>
      (options ?? field.options).any((option) => option.value == value),
  };
  if (valid) return null;

  return switch (field.type) {
    FieldType.amount => 'Indique um valor válido, sem separador de milhares. Por exemplo: 1500,00.',
    FieldType.select || FieldType.dependentSelect => 'Escolha uma opção.',
    _ => 'Indique um número válido.',
  };
}
