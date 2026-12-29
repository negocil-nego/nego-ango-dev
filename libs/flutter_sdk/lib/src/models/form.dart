import 'json.dart';

enum FieldType {
  text,
  number,
  amount,
  select;

  /// Um tipo que esta versão não conheça aparece como texto.
  static FieldType parse(Object? name) =>
      values.asNameMap()[name] ?? FieldType.text;
}

class FieldOption {
  const FieldOption({required this.label, required this.value});

  FieldOption.fromJson(Json json)
    : this(label: json['label'] as String, value: json['value'] as String);

  final String label;
  final String value;
}

class FormFieldInfo {
  const FormFieldInfo({
    required this.id,
    required this.name,
    required this.key,
    required this.type,
    required this.required,
    this.value,
    this.helpText,
    this.options = const [],
  });

  FormFieldInfo.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        key: json['key'] as String,
        type: FieldType.parse(json['type']),
        required: json['required'] as bool? ?? false,
        value: json['value'] as String?,
        helpText: json['helpText'] as String?,
        options: listFrom(json['options'], FieldOption.fromJson),
      );

  final String id;

  /// Texto apresentado, por exemplo "Referência".
  final String name;

  /// Nome do valor enviado, por exemplo "reference".
  final String key;
  final FieldType type;
  final bool required;
  final String? value;
  final String? helpText;
  final List<FieldOption> options;
}

class ServiceForm {
  const ServiceForm({
    required this.id,
    required this.name,
    required this.fields,
  });

  ServiceForm.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        fields: listFrom(json['fields'], FormFieldInfo.fromJson),
      );

  final String id;
  final String name;
  final List<FormFieldInfo> fields;
}
