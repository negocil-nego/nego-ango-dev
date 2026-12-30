import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/cards.dart';
import '../widgets/service_logo.dart';

/// Duas colunas em que os cartões da mesma linha têm a mesma altura.
class ServiceGrid extends StatelessWidget {
  const ServiceGrid({
    super.key,
    required this.services,
    required this.baseUrl,
    required this.onSelected,
  });

  final List<Service> services;
  final String baseUrl;
  final ValueChanged<Service> onSelected;

  @override
  Widget build(BuildContext context) {
    return Column(
      spacing: 12,
      children: [
        for (var i = 0; i < services.length; i += 2)
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 12,
              children: [
                Expanded(child: _card(services[i])),
                Expanded(
                  child: i + 1 < services.length
                      ? _card(services[i + 1])
                      : const SizedBox(),
                ),
              ],
            ),
          ),
      ],
    );
  }

  /// O logótipo em cima e, por baixo, o nome centrado numa só linha.
  Widget _card(Service service) {
    return ChoiceCard(
      onTap: () => onSelected(service),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: 10,
        children: [
          if (service.logo != null)
            ServiceLogo(logo: service.logo!, baseUrl: baseUrl, large: true),
          // Um nome longo acaba em reticências; o leitor de ecrã lê-o inteiro.
          Text(
            service.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: const TextStyle(fontWeight: FontWeight.w500),
          ),
        ],
      ),
    );
  }
}
