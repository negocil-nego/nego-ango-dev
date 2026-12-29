import 'package:material_ui/material_ui.dart';

import 'brand.dart';

/// Cabeçalho do bottom sheet: pega, voltar, nome do projecto, marca e fechar.
class FlowHeader extends StatelessWidget {
  const FlowHeader({
    super.key,
    required this.title,
    required this.color,
    this.onBack,
    this.onClose,
  });

  final String title;
  final Color color;
  final VoidCallback? onBack;
  final VoidCallback? onClose;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const SizedBox(height: 10),
        Container(
          width: 40,
          height: 4,
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.4),
            borderRadius: BorderRadius.circular(2),
          ),
        ),
        SizedBox(
          height: 60,
          child: NavigationToolbar(
            leading: onBack == null
                ? null
                : TextButton.icon(
                    onPressed: onBack,
                    style: TextButton.styleFrom(
                      foregroundColor: color,
                      textStyle: const TextStyle(fontSize: 16),
                    ),
                    icon: const Icon(Icons.chevron_left),
                    label: const Text('Voltar'),
                  ),
            middle: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (title.isNotEmpty)
                  Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: color,
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                const SizedBox(height: 4),
                Brand(color: color),
              ],
            ),
            trailing: onClose == null
                ? null
                : IconButton(
                    onPressed: onClose,
                    tooltip: 'Fechar',
                    color: color,
                    icon: const Icon(Icons.close),
                  ),
          ),
        ),
        Container(
          height: 10,
          margin: const EdgeInsets.symmetric(horizontal: 28),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.24),
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
          ),
        ),
      ],
    );
  }
}
