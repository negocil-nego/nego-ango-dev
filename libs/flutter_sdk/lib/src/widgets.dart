import 'package:material_ui/material_ui.dart';

/// Explicações e ajudas, num tom mais leve.
TextStyle? mutedText(BuildContext context) {
  final theme = Theme.of(context);
  return theme.textTheme.bodyMedium?.copyWith(
    color: theme.colorScheme.onSurfaceVariant,
  );
}

/// Margens do conteúdo, com espaço para a barra de gestos do telemóvel.
EdgeInsets sheetPadding(BuildContext context) => EdgeInsets.fromLTRB(
  20,
  28,
  20,
  28 + MediaQuery.viewPaddingOf(context).bottom,
);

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
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: foreground.withValues(alpha: 0.4),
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
                        foregroundColor: foreground,
                        textStyle: const TextStyle(fontSize: 16),
                      ),
                      icon: const Icon(Icons.chevron_left),
                      label: const Text('Voltar'),
                    ),
              middle: Text(
                title,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: foreground,
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              trailing: onClose == null
                  ? null
                  : IconButton(
                      onPressed: onClose,
                      tooltip: 'Fechar',
                      color: foreground,
                      icon: const Icon(Icons.close),
                    ),
            ),
          ),
          Container(
            height: 10,
            margin: const EdgeInsets.symmetric(horizontal: 28),
            decoration: BoxDecoration(
              color: foreground.withValues(alpha: 0.24),
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(28),
              ),
            ),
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

class ScreenTitle extends StatelessWidget {
  const ScreenTitle({super.key, required this.title, required this.subtitle});

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 4,
      children: [
        Semantics(
          header: true,
          child: Text(title, style: Theme.of(context).textTheme.titleLarge),
        ),
        Text(subtitle, style: mutedText(context)),
      ],
    );
  }
}

/// Cartão que ganha um contorno quando está escolhido.
class ChoiceCard extends StatelessWidget {
  const ChoiceCard({
    super.key,
    required this.child,
    required this.onTap,
    this.selected = false,
  });

  final Widget child;
  final VoidCallback? onTap;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final card = Theme.of(context).cardTheme;
    final shape = switch (card.shape) {
      final OutlinedBorder shape => shape,
      _ => RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    };

    return Material(
      color: selected ? colors.surface : card.color ?? colors.surfaceContainer,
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
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: child,
          ),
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

/// Fundo branco fixo, porque os logótipos foram desenhados para fundos claros.
class ServiceLogo extends StatelessWidget {
  const ServiceLogo({super.key, required this.logo, required this.baseUrl});

  final String logo;
  final String baseUrl;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 48,
      height: 40,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Image.network(
        logo.startsWith('/') ? '$baseUrl$logo' : logo,
        fit: BoxFit.contain,
        excludeFromSemantics: true,
        errorBuilder: (_, _, _) => const SizedBox(),
      ),
    );
  }
}

class LoadingView extends StatelessWidget {
  const LoadingView({super.key});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: CircularProgressIndicator(
        color: Theme.of(context).colorScheme.secondary,
        semanticsLabel: 'A carregar',
      ),
    );
  }
}

/// Mensagem ao centro, para a confirmação, os erros e a lista vazia.
class MessageView extends StatelessWidget {
  const MessageView({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.action,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String message;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(28),
        child: Semantics(
          liveRegion: true,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 60, color: theme.colorScheme.secondary),
              const SizedBox(height: 20),
              Text(
                title,
                textAlign: TextAlign.center,
                style: theme.textTheme.titleLarge,
              ),
              const SizedBox(height: 6),
              Text(
                message,
                textAlign: TextAlign.center,
                style: mutedText(context),
              ),
              if (action != null) ...[
                const SizedBox(height: 28),
                OutlinedButton(onPressed: onAction, child: Text(action!)),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
