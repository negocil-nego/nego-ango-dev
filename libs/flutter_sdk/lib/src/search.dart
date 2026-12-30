import 'models/models.dart';

const _accents = {
  'á': 'a', 'à': 'a', 'â': 'a', 'ã': 'a', 'ä': 'a', //
  'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
  'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i',
  'ó': 'o', 'ò': 'o', 'ô': 'o', 'õ': 'o', 'ö': 'o',
  'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u',
  'ç': 'c', 'ñ': 'n',
};

/// Sem maiúsculas nem acentos, para "agua" encontrar "Água".
String _simplify(String text) => text
    .toLowerCase()
    .trim()
    .split('')
    .map((letter) => _accents[letter] ?? letter)
    .join();

/// Os grupos com os serviços que têm o [text] no nome. Se estiver no nome do grupo, ficam
/// todos os serviços dele. Os grupos sem serviços desaparecem.
List<({String name, List<Service> services})> searchServices(
  List<ServiceGroup> groups,
  String text,
) {
  final query = _simplify(text);
  return [
    for (final group in groups)
      (
        name: group.name,
        services: _simplify(group.name).contains(query)
            ? group.services
            : group.services
                  .where((service) => _simplify(service.name).contains(query))
                  .toList(),
      ),
  ].where((group) => group.services.isNotEmpty).toList();
}
