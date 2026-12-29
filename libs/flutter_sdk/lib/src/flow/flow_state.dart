import 'package:material_ui/material_ui.dart';

import '../client/errors.dart';
import '../models/models.dart';
import '../screens/flow_content.dart';
import '../theme/select_theme.dart';
import '../widgets/flow_scaffold.dart';
import 'nego_ango_flow.dart';

/// O estado do [NegoAngoFlow]: o projecto carregado e o passo em que a pessoa está.
class FlowState extends State<NegoAngoFlow> {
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

  void _done(Submission submission) {
    setState(() => _submitted = true);
    widget.onSubmitted?.call(submission);
  }

  @override
  Widget build(BuildContext context) {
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
          data: selectTheme(
            context,
            mode: widget.themeMode,
            theme: widget.theme,
            darkTheme: widget.darkTheme,
          ),
          child: FlowScaffold(
            title: _project?.name ?? '',
            onBack: service == null ? null : () => _openService(null),
            onClose: widget.onClose,
            child: FlowContent(
              client: widget.client,
              metadata: widget.metadata,
              project: _project,
              failure: _failure,
              service: service,
              submitted: _submitted,
              onRetry: _retry,
              onRestart: () => _openService(null),
              onSelected: _openService,
              onDone: _done,
              onError: widget.onError,
            ),
          ),
        ),
      ),
    );
  }
}
