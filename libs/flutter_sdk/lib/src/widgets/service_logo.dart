import 'package:material_ui/material_ui.dart';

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
