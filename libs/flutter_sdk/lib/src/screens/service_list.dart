import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../search.dart';
import '../widgets/messages.dart';
import '../widgets/search_field.dart';
import '../widgets/text_styles.dart';
import 'service_grid.dart';

/// Primeira tela: a pesquisa e os serviços, separados por grupo.
class ServiceList extends StatefulWidget {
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
  State<ServiceList> createState() => _ServiceListState();
}

class _ServiceListState extends State<ServiceList> {
  String _search = '';

  @override
  Widget build(BuildContext context) {
    if (widget.groups.every((group) => group.services.isEmpty)) {
      return MessageView(
        icon: Icons.inbox_outlined,
        title: 'Ainda não há serviços',
        message: 'Este projecto ainda não tem serviços disponíveis.',
      );
    }

    final texts = Theme.of(context).textTheme;
    final visible = searchServices(widget.groups, _search);
    return ListView(
      padding: sheetPadding(context),
      children: [
        Semantics(
          header: true,
          child: Text('Serviços', style: texts.titleLarge),
        ),
        const SizedBox(height: 16),
        SearchField(onChanged: (text) => setState(() => _search = text)),
        if (visible.isEmpty) ...[
          const SizedBox(height: 32),
          Semantics(
            liveRegion: true,
            child: Text(
              'Nenhum serviço encontrado.',
              textAlign: TextAlign.center,
              style: mutedText(context),
            ),
          ),
        ],
        for (final group in visible) ...[
          const SizedBox(height: 24),
          Semantics(
            header: true,
            child: Text(group.name, style: texts.titleMedium),
          ),
          const SizedBox(height: 12),
          ServiceGrid(
            services: group.services,
            baseUrl: widget.baseUrl,
            onSelected: widget.onSelected,
          ),
        ],
      ],
    );
  }
}
