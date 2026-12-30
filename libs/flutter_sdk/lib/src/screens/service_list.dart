import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/messages.dart';
import '../widgets/screen_title.dart';
import '../widgets/text_styles.dart';
import 'service_grid.dart';

/// Primeira tela: os serviços, separados por grupo.
class ServiceList extends StatelessWidget {
  const ServiceList({
    super.key,
    required this.groups,
    required this.baseUrl,
    required this.onSelected,
  });

  final List<ServiceGroup> groups;
  final String baseUrl;
  final ValueChanged<Service> onSelected;

  @override
  Widget build(BuildContext context) {
    final visible = groups.where((group) => group.services.isNotEmpty).toList();
    if (visible.isEmpty) {
      return MessageView(
        icon: Icons.inbox_outlined,
        title: 'Ainda não há serviços',
        message: 'Este projecto ainda não tem serviços disponíveis.',
      );
    }

    return ListView(
      padding: sheetPadding(context),
      children: [
        ScreenTitle(
          title: 'O que pretende fazer?',
          subtitle: 'Escolha um serviço para preencher o pedido.',
        ),
        for (final group in visible) ...[
          const SizedBox(height: 28),
          Semantics(
            header: true,
            child: Text(
              group.name,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ),
          const SizedBox(height: 12),
          ServiceGrid(
            services: group.services,
            baseUrl: baseUrl,
            onSelected: onSelected,
          ),
        ],
      ],
    );
  }
}
