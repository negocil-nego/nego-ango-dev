import 'package:material_ui/material_ui.dart';

import '../client/errors.dart';
import '../models/models.dart';
import 'form_screen_state.dart';

typedef SubmitForm = Future<Submission> Function(
  ServiceForm form,
  Map<String, String> values,
  String idempotencyKey,
);

/// Segunda tela: o formulário do serviço. Se houver vários, escolhe-se no topo.
class FormScreen extends StatefulWidget {
  const FormScreen({
    super.key,
    required this.service,
    required this.baseUrl,
    required this.onSubmit,
    required this.onDone,
    this.onError,
  });

  final Service service;
  final String baseUrl;
  final SubmitForm onSubmit;
  final ValueChanged<Submission> onDone;
  final ValueChanged<NegoAngoException>? onError;

  @override
  State<FormScreen> createState() => FormScreenState();
}
