import 'form.dart';
import 'json.dart';

class Service {
  const Service({
    required this.id,
    required this.name,
    required this.forms,
    this.logo,
    this.testMode = true,
  });

  Service.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        logo: json['logo'] as String?,
        testMode: json['testMode'] as bool? ?? true,
        forms: listFrom(json['forms'], ServiceForm.fromJson),
      );

  final String id;
  final String name;
  final String? logo;

  /// Falso só quando o contrato com a empresa do serviço está aprovado. Se for verdadeiro, ou se o
  /// backend não o indicar, o formulário abre mas não se envia.
  final bool testMode;
  final List<ServiceForm> forms;
}

class ServiceGroup {
  const ServiceGroup({
    required this.id,
    required this.name,
    required this.services,
  });

  ServiceGroup.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        services: listFrom(json['services'], Service.fromJson),
      );

  final String id;
  final String name;
  final List<Service> services;
}

class Project {
  const Project({required this.id, required this.name, required this.groups});

  Project.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        groups: listFrom(json['groups'], ServiceGroup.fromJson),
      );

  final String id;
  final String name;
  final List<ServiceGroup> groups;
}
