import 'package:material_ui/material_ui.dart';

/// O botão de envio, que não aceita toques enquanto o pedido está a decorrer.
class SubmitButton extends StatelessWidget {
  const SubmitButton({
    super.key,
    required this.sending,
    required this.onPressed,
  });

  final bool sending;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => FilledButton(
    onPressed: sending ? null : onPressed,
    child: Text(sending ? 'A enviar…' : 'Enviar'),
  );
}
