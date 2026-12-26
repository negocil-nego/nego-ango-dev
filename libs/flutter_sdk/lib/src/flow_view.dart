import 'package:material_ui/material_ui.dart';

import 'client.dart';
import 'form_view.dart';
import 'models.dart';
import 'theme.dart';
import 'widgets.dart';

/// As telas do fluxo: serviços por grupo, formulário e confirmação.
///
/// Normalmente abre-se com `showNegoAngoFlow`. Use este widget directamente para pôr as
/// telas numa página sua.
class NegoAngoFlow extends StatefulWidget {
  const NegoAngoFlow({
    super.key,
    required this.client,
    this.metadata = const {},
    this.theme = const NegoAngoTheme(),
    this.onSubmitted,
    this.onError,
    this.onClose,
  });

  final NegoAngoClient client;

  /// Dados seus, devolvidos no webhook junto com a submissão.
  final Map<String, String> metadata;
  final NegoAngoTheme theme;
  final ValueChanged<Submission>? onSubmitted;
  final ValueChanged<NegoAngoException>? onError;

  /// Mostra o botão de fechar quando está definido.
  final VoidCallback? onClose;

  @override
  State<NegoAngoFlow> createState() => _NegoAngoFlowState();
}

class _NegoAngoFlowState extends State<NegoAngoFlow> {
  Project? _project;
  NegoAngoException? _failure;
  Service? _service;
  bool _submitted = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final project = await widget.client.getProject();
      if (mounted) setState(() => _project = project);
    } on NegoAngoException catch (error) {
      if (!mounted) return;
      setState(() => _failure = error);
      widget.onError?.call(error);
    }
  }

  void _retry() {
    setState(() => _failure = null);
    _load();
  }

  void _openService(Service? service) => setState(() {
    _service = service;
    _submitted = false;
  });

  @override
  Widget build(BuildContext context) {
    final theme = widget.theme;
    final service = _service;

    return PopScope(
      // O botão "voltar" do Android regressa aos serviços antes de fechar.
      canPop: service == null,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _openService(null);
      },
      // As telas trazem as suas traduções, por isso não dependem das da aplicação.
      child: Localizations.override(
        context: context,
        locale: const Locale('pt'),
        delegates: GlobalMaterialLocalizations.delegates,
        child: Theme(
          data: ThemeData(
            colorScheme: ColorScheme.fromSeed(
              seedColor: theme.header,
              primary: theme.header,
              error: theme.error,
              surface: theme.surface,
            ),
          ),
          child: FlowScaffold(
            theme: theme,
            title: _project?.name ?? '',
            onBack: service == null ? null : () => _openService(null),
            onClose: widget.onClose,
            child: _content(theme, service),
          ),
        ),
      ),
    );
  }

  Widget _content(NegoAngoTheme theme, Service? service) {
    final failure = _failure;
    if (failure != null) {
      return MessageView(
        theme: theme,
        icon: Icons.cloud_off_outlined,
        title: 'Não foi possível abrir',
        message: failure.message,
        action: 'Tentar novamente',
        onAction: _retry,
      );
    }

    final project = _project;
    if (project == null) {
      return Center(
        child: CircularProgressIndicator(
          color: theme.accent,
          semanticsLabel: 'A carregar',
        ),
      );
    }

    if (_submitted) {
      return MessageView(
        theme: theme,
        icon: Icons.check_circle_outline,
        title: 'Pedido enviado',
        message: 'Recebemos o seu pedido de ${service!.name}.',
        action: 'Fazer outro pedido',
        onAction: () => _openService(null),
      );
    }

    if (service != null) {
      return FormScreen(
        key: ValueKey(service.id),
        theme: theme,
        service: service,
        baseUrl: widget.client.baseUrl,
        onSubmit: (form, values, idempotencyKey) => widget.client.submit(
          serviceId: service.id,
          formId: form.id,
          values: values,
          idempotencyKey: idempotencyKey,
          metadata: widget.metadata,
        ),
        onDone: (submission) {
          setState(() => _submitted = true);
          widget.onSubmitted?.call(submission);
        },
        onError: widget.onError,
      );
    }

    return ServiceList(
      theme: theme,
      groups: project.groups,
      baseUrl: widget.client.baseUrl,
      onSelected: _openService,
    );
  }
}

/// Primeira tela: os serviços, separados por grupo.
class ServiceList extends StatelessWidget {
  const ServiceList({
    super.key,
    required this.theme,
    required this.groups,
    required this.baseUrl,
    required this.onSelected,
  });

  final NegoAngoTheme theme;
  final List<ServiceGroup> groups;
  final String baseUrl;
  final ValueChanged<Service> onSelected;

  @override
  Widget build(BuildContext context) {
    final visible = groups.where((group) => group.services.isNotEmpty).toList();
    if (visible.isEmpty) {
      return MessageView(
        theme: theme,
        icon: Icons.inbox_outlined,
        title: 'Ainda não há serviços',
        message: 'Este projecto ainda não tem serviços disponíveis.',
      );
    }

    return ListView(
      padding: sheetPadding(context),
      children: [
        ScreenTitle(
          theme: theme,
          title: 'O que pretende fazer?',
          subtitle: 'Escolha um serviço para preencher o pedido.',
        ),
        for (final group in visible) ...[
          const SizedBox(height: 28),
          Semantics(
            header: true,
            child: Text(
              group.name,
              style: TextStyle(
                color: theme.text,
                fontSize: 18,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
          const SizedBox(height: 12),
          _grid(group.services),
        ],
      ],
    );
  }

  /// Duas colunas em que os cartões da mesma linha têm a mesma altura.
  Widget _grid(List<Service> services) {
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

  Widget _card(Service service) {
    return ChoiceCard(
      theme: theme,
      onTap: () => onSelected(service),
      child: Row(
        spacing: 10,
        children: [
          if (service.logo != null)
            ServiceLogo(logo: service.logo!, baseUrl: baseUrl),
          Expanded(
            child: Text(
              service.name,
              style: TextStyle(color: theme.text, fontSize: 15, height: 1.25),
            ),
          ),
        ],
      ),
    );
  }
}
