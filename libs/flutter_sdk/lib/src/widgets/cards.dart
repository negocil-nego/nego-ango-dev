import 'package:material_ui/material_ui.dart';

/// Cartão que ganha um contorno quando está escolhido.
class ChoiceCard extends StatelessWidget {
  const ChoiceCard({
    super.key,
    required this.child,
    required this.onTap,
    this.selected = false,
    this.padding = const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
  });

  final Widget child;
  final VoidCallback? onTap;
  final bool selected;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final card = Theme.of(context).cardTheme;
    final shape = switch (card.shape) {
      final OutlinedBorder shape => shape,
      _ => RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    };

    return Material(
      color: selected ? colors.surface : card.color ?? colors.surface,
      clipBehavior: Clip.antiAlias,
      shape: selected
          ? shape.copyWith(
              side: BorderSide(color: colors.secondary, width: 1.5),
            )
          : shape,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 60),
          child: Padding(padding: padding, child: child),
        ),
      ),
    );
  }
}

/// Uma opção de uma lista em que só se escolhe uma.
class RadioCard extends StatelessWidget {
  const RadioCard({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: ChoiceCard(
        selected: selected,
        onTap: onTap,
        child: Row(
          spacing: 12,
          children: [
            Icon(
              selected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: selected
                  ? theme.colorScheme.secondary
                  : theme.colorScheme.onSurfaceVariant,
            ),
            Expanded(child: Text(label, style: theme.textTheme.bodyLarge)),
          ],
        ),
      ),
    );
  }
}
