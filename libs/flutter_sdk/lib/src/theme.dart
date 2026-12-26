import 'package:material_ui/material_ui.dart';

/// Cores das telas. Mude as que quiser para combinar com a sua aplicação.
class NegoAngoTheme {
  const NegoAngoTheme({
    this.header = const Color(0xFF00275C),
    this.accent = const Color(0xFFC47A00),
    this.surface = Colors.white,
    this.card = const Color(0xFFF1F6F7),
    this.text = const Color(0xFF111827),
    this.muted = const Color(0xFF5B6572),
    this.error = const Color(0xFFB91C1C),
  });

  /// Cabeçalho e botão principal.
  final Color header;

  /// Contorno do que está escolhido e botões secundários.
  final Color accent;
  final Color surface;
  final Color card;
  final Color text;
  final Color muted;
  final Color error;
}
