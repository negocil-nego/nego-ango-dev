import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/text_styles.dart';

/// O botão de envio, que não aceita toques em modo de teste nem enquanto o pedido está a decorrer.
class SubmitButton extends StatelessWidget {
  const SubmitButton(
    this.service, {
    super.key,
    required this.sending,
    required this.onPressed,
  });

  final Service service;
  final bool sending;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    spacing: 16,
    children: [
      if (service.testMode)
        Text(
          'Serviço em modo de teste. Ainda não é possível concluir esta operação.',
          style: mutedText(context),
        ),
      FilledButton(
        onPressed: sending || service.testMode ? null : onPressed,
        child: Text(sending ? 'A enviar…' : 'Enviar'),
      ),
    ],
  );
}
