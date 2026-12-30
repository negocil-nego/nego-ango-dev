import 'package:material_ui/material_ui.dart';

import '../client/client.dart';
import '../client/errors.dart';
import '../form/form_screen.dart';
import '../models/models.dart';
import '../widgets/messages.dart';
import 'service_list.dart';

/// Escolhe a tela: erro, a carregar, confirmação, formulário ou serviços.
class FlowContent extends StatelessWidget {
  const FlowContent({
    super.key,
    required this.client,
    required this.metadata,
    required this.project,
    required this.failure,
    required this.service,
    required this.submitted,
    required this.onRetry,
    required this.onRestart,
    required this.onSelected,
    required this.onDone,
    this.onError,
  });

  final NegoAngoClient client;
  final Map<String, String> metadata;
  final Project? project;
  final NegoAngoException? failure;
  final Service? service;
  final bool submitted;
  final VoidCallback onRetry;
  final VoidCallback onRestart;
  final ValueChanged<Service> onSelected;
  final ValueChanged<Submission> onDone;
  final ValueChanged<NegoAngoException>? onError;

  @override
  Widget build(BuildContext context) {
    final service = this.service;
    final failure = this.failure;
    if (failure != null) {
      return MessageView(
        icon: Icons.cloud_off_outlined,
        title: 'Não foi possível abrir',
        message: failure.message,
        action: 'Tentar novamente',
        onAction: onRetry,
      );
    }

    final project = this.project;
    if (project == null) {
      return const LoadingView();
    }

    if (submitted) {
      return MessageView(
        icon: Icons.check_circle_outline,
        title: 'Pedido enviado',
        message: 'Recebemos o seu pedido de ${service!.name}.',
        action: 'Fazer outro pedido',
        onAction: onRestart,
      );
    }

    if (service != null) {
      return FormScreen(
        key: ValueKey(service.id),
        service: service,
        baseUrl: client.baseUrl,
        onSubmit: (form, values, idempotencyKey) => client.submit(
          serviceId: service.id,
          formId: form.id,
          values: values,
          idempotencyKey: idempotencyKey,
          metadata: metadata,
        ),
        onDone: onDone,
        onError: onError,
      );
    }

    return ServiceList(
      groups: project.groups,
      baseUrl: client.baseUrl,
      onSelected: onSelected,
    );
  }
}
