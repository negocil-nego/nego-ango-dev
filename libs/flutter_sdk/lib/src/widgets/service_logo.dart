import 'package:material_ui/material_ui.dart';

/// Fundo branco fixo, porque os logótipos foram desenhados para fundos claros.
class ServiceLogo extends StatelessWidget {
  const ServiceLogo({
    super.key,
    required this.logo,
    required this.baseUrl,
    this.large = false,
  });

  final String logo;
  final String baseUrl;

  /// Tamanho dos cartões, onde o logótipo fica sozinho na linha.
  final bool large;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: large ? 88 : 48,
      height: large ? 56 : 40,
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
