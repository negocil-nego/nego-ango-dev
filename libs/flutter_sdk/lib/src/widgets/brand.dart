import 'package:material_ui/material_ui.dart';

/// A assinatura da plataforma, por baixo do nome do projecto.
///
/// A imagem é o quadrado central do logótipo Ovikele, que se lê em tamanho pequeno.
class Brand extends StatelessWidget {
  const Brand({super.key, required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Image.asset(
          'assets/ovikele.png',
          package: 'nego_ango_flutter',
          width: 20,
          height: 20,
          filterQuality: FilterQuality.medium,
          excludeFromSemantics: true,
        ),
        const SizedBox(width: 6),
        Text(
          'Ovikele',
          style: TextStyle(
            color: color.withValues(alpha: 0.8),
            fontSize: 13,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }
}
