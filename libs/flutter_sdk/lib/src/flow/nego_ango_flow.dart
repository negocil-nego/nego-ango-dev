import 'package:material_ui/material_ui.dart';

import '../client/client.dart';
import '../client/errors.dart';
import '../models/models.dart';
import '../theme/theme.dart';
import 'flow_state.dart';

/// As telas do fluxo: serviços por grupo, formulário e confirmação.
///
/// Normalmente abre-se com `showNegoAngoFlow`. Use este widget directamente para pôr as
/// telas numa página sua.
class NegoAngoFlow extends StatefulWidget {
  const NegoAngoFlow({
    super.key,
    required this.client,
    this.metadata = const {},
    this.theme,
    this.darkTheme,
    this.themeMode = ThemeMode.light,
    this.onSubmitted,
    this.onError,
    this.onClose,
  });

  final NegoAngoClient client;

  /// Dados seus, devolvidos no webhook junto com a submissão.
  final Map<String, String> metadata;

  /// Tema do modo claro. Por omissão, [NegoAngoTheme.light].
  final ThemeData? theme;

  /// Tema do modo escuro. Por omissão, [NegoAngoTheme.dark].
  final ThemeData? darkTheme;

  /// Claro por omissão. Com `ThemeMode.system`, segue o telemóvel.
  final ThemeMode themeMode;
  final ValueChanged<Submission>? onSubmitted;
  final ValueChanged<NegoAngoException>? onError;

  /// Mostra o botão de fechar quando está definido.
  final VoidCallback? onClose;

  @override
  State<NegoAngoFlow> createState() => FlowState();
}
