import 'package:material_ui/material_ui.dart';

import '../client/client.dart';
import '../client/errors.dart';
import '../models/models.dart';
import 'bottom_sheet_route.dart';
import 'nego_ango_flow.dart';

/// Abre os serviços do projecto num bottom sheet.
///
/// Devolve a última submissão feita, ou null se a pessoa fechar sem enviar nada.
///
/// Sem [baseUrl], usa o backend escolhido no projecto.
///
/// O [theme], o [darkTheme] e o [themeMode] funcionam como os do `MaterialApp`.
Future<Submission?> showNegoAngoFlow(
  BuildContext context, {
  required String projectId,
  required String apiKey,
  required String apiPassword,
  String? baseUrl,
  Map<String, String> metadata = const {},
  ThemeData? theme,
  ThemeData? darkTheme,
  ThemeMode themeMode = ThemeMode.light,
  ValueChanged<Submission>? onSubmitted,
  ValueChanged<NegoAngoException>? onError,
}) async {
  final client = NegoAngoClient(
    projectId: projectId,
    apiKey: apiKey,
    apiPassword: apiPassword,
    baseUrl: baseUrl,
  );
  Submission? last;

  await Navigator.of(context).push(
    BottomSheetRoute(
      builder: (context) => NegoAngoFlow(
        client: client,
        metadata: metadata,
        theme: theme,
        darkTheme: darkTheme,
        themeMode: themeMode,
        onSubmitted: (submission) {
          last = submission;
          onSubmitted?.call(submission);
        },
        onError: onError,
        onClose: () => Navigator.of(context).pop(),
      ),
    ),
  );
  client.close();
  return last;
}
