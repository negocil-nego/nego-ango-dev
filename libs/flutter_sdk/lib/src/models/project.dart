import 'form.dart';
import 'json.dart';

class Service {
  const Service({
    required this.id,
    required this.name,
    required this.forms,
    this.logo,
  });

  Service.fromJson(Json json)
    : this(
        id: json['id'] as String,
        name: json['name'] as String,
        logo: json['logo'] as String?,
        forms: listFrom(json['forms'], ServiceForm.fromJson),
      );

  final String id;
  final String name;
  final String? logo;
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
