import 'package:material_ui/material_ui.dart';

import 'theme.dart';

/// Margens do conteúdo, com espaço para a barra de gestos do telemóvel.
EdgeInsets sheetPadding(BuildContext context) => EdgeInsets.fromLTRB(
  20,
  28,
  20,
  28 + MediaQuery.viewPaddingOf(context).bottom,
);

/// Cabeçalho escuro com a folha clara por cima.
class FlowScaffold extends StatelessWidget {
  const FlowScaffold({
    super.key,
    required this.theme,
    required this.title,
    required this.child,
    this.onBack,
    this.onClose,
  });

  final NegoAngoTheme theme;
  final String title;
  final Widget child;
  final VoidCallback? onBack;
  final VoidCallback? onClose;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: theme.header,
      child: Column(
        children: [
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: Colors.white38,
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
                        foregroundColor: Colors.white,
                        textStyle: const TextStyle(fontSize: 16),
                      ),
                      icon: const Icon(Icons.chevron_left),
                      label: const Text('Voltar'),
                    ),
              middle: Text(
                title,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                ),
              ),
              trailing: onClose == null
                  ? null
                  : IconButton(
                      onPressed: onClose,
                      tooltip: 'Fechar',
                      color: Colors.white,
                      icon: const Icon(Icons.close),
                    ),
            ),
          ),
          Container(
            height: 10,
            margin: const EdgeInsets.symmetric(horizontal: 28),
            decoration: const BoxDecoration(
              color: Colors.white24,
              borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
            ),
          ),
          Expanded(
            child: Material(
              color: theme.surface,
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
  const ScreenTitle({
    super.key,
    required this.theme,
    required this.title,
    required this.subtitle,
  });

  final NegoAngoTheme theme;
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
          child: Text(
            title,
            style: TextStyle(
              color: theme.text,
              fontSize: 22,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Text(
          subtitle,
          style: TextStyle(color: theme.muted, fontSize: 15, height: 1.35),
        ),
      ],
    );
  }
}

/// Cartão claro que ganha um contorno quando está escolhido.
class ChoiceCard extends StatelessWidget {
  const ChoiceCard({
    super.key,
    required this.theme,
    required this.child,
    required this.onTap,
    this.selected = false,
  });

  final NegoAngoTheme theme;
  final Widget child;
  final VoidCallback? onTap;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: selected ? theme.surface : theme.card,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: selected ? theme.accent : theme.card,
          width: 1.5,
        ),
      ),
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
    required this.theme,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final NegoAngoTheme theme;
  final String label;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: ChoiceCard(
        theme: theme,
        selected: selected,
        onTap: onTap,
        child: Row(
          spacing: 12,
          children: [
            Icon(
              selected ? Icons.radio_button_checked : Icons.radio_button_off,
              color: selected ? theme.accent : theme.muted,
            ),
            Expanded(
              child: Text(
                label,
                style: TextStyle(color: theme.text, fontSize: 16),
              ),
            ),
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

/// Mensagem ao centro, para a confirmação, os erros e a lista vazia.
class MessageView extends StatelessWidget {
  const MessageView({
    super.key,
    required this.theme,
    required this.icon,
    required this.title,
    required this.message,
    this.action,
    this.onAction,
  });

  final NegoAngoTheme theme;
  final IconData icon;
  final String title;
  final String message;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(28),
        child: Semantics(
          liveRegion: true,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 60, color: theme.accent),
              const SizedBox(height: 20),
              Text(
                title,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: theme.text,
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                message,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: theme.muted,
                  fontSize: 15,
                  height: 1.35,
                ),
              ),
              if (action != null) ...[
                const SizedBox(height: 28),
                OutlinedButton(
                  onPressed: onAction,
                  style: OutlinedButton.styleFrom(
                    foregroundColor: theme.header,
                    side: BorderSide(color: theme.accent, width: 1.5),
                    shape: const StadiumBorder(),
                    minimumSize: const Size(220, 52),
                    textStyle: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  child: Text(action!),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
