import 'field_option.dart';
import 'field_type.dart';
import 'json.dart';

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
    this.dependenceFormId,
    this.switchCases = const [],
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
        dependenceFormId: json['dependenceFormId'] as String?,
        switchCases: listFrom(json['switch'], SwitchCase.fromJson),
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

  /// Id do campo que tem de estar preenchido antes deste.
  final String? dependenceFormId;

  /// Só no tipo [FieldType.dependentSelect].
  final List<SwitchCase> switchCases;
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
