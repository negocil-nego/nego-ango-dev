import 'json.dart';

class FieldOption {
  const FieldOption({this.id, required this.label, required this.value});

  FieldOption.fromJson(Json json)
    : this(
        id: json['id'] as String?,
        label: json['label'] as String,
        value: json['value'] as String,
      );

  final String? id;
  final String label;
  final String value;
}

/// As opções a mostrar quando se escolhe [optionId] no campo de que depende.
class SwitchCase {
  const SwitchCase({required this.optionId, required this.options});

  SwitchCase.fromJson(Json json)
    : this(
        optionId: json['optionId'] as String,
        options: listFrom(json['options'], FieldOption.fromJson),
      );

  final String optionId;
  final List<FieldOption> options;
}
