import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../widgets/cards.dart';
import '../widgets/screen_title.dart';
import '../widgets/service_logo.dart';

/// Topo da tela do formulário: o serviço e, se houver vários, a escolha do pedido.
class FormHeader extends StatelessWidget {
  const FormHeader({
    super.key,
    required this.service,
    required this.form,
    required this.baseUrl,
    required this.onChoose,
  });

  final Service service;
  final ServiceForm? form;
  final String baseUrl;

  /// Null enquanto o pedido está a ser enviado.
  final ValueChanged<ServiceForm>? onChoose;

  @override
  Widget build(BuildContext context) {
    final form = this.form;
    final onChoose = this.onChoose;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          spacing: 14,
          children: [
            if (service.logo != null)
              ServiceLogo(logo: service.logo!, baseUrl: baseUrl),
            Expanded(
              child: ScreenTitle(
                title: service.name,
                subtitle: form == null
                    ? 'Este serviço ainda não tem formulários.'
                    : service.forms.length > 1
                    ? 'Escolha o tipo de pedido e preencha os dados.'
                    : form.name,
              ),
            ),
          ],
        ),
        if (service.forms.length > 1) ...[
          const SizedBox(height: 24),
          for (final item in service.forms)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: RadioCard(
                label: item.name,
                selected: item == form,
                onTap: onChoose == null ? null : () => onChoose(item),
              ),
            ),
        ],
      ],
    );
  }
}
