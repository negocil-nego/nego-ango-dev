import 'package:material_ui/material_ui.dart';

import 'flow_header.dart';

/// Cabeçalho com a folha arredondada por cima.
class FlowScaffold extends StatelessWidget {
  const FlowScaffold({
    super.key,
    required this.title,
    required this.child,
    this.onBack,
    this.onClose,
  });

  final String title;
  final Widget child;
  final VoidCallback? onBack;
  final VoidCallback? onClose;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;
    final background =
        theme.appBarTheme.backgroundColor ?? colors.inverseSurface;
    final foreground =
        theme.appBarTheme.foregroundColor ?? colors.onInverseSurface;

    return Material(
      color: background,
      child: Column(
        children: [
          FlowHeader(
            title: title,
            color: foreground,
            onBack: onBack,
            onClose: onClose,
          ),
          Expanded(
            child: Material(
              color: colors.surface,
              clipBehavior: Clip.antiAlias,
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(28),
              ),
              child: SizedBox(width: double.infinity, child: child),
            ),
          ),
        ],
      ),
    );
  }
}
