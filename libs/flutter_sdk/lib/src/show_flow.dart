import 'package:material_ui/material_ui.dart';

import 'client.dart';
import 'flow_view.dart';
import 'models.dart';

/// Abre os serviços do projecto num bottom sheet.
///
/// Devolve a última submissão feita, ou null se a pessoa fechar sem enviar nada.
///
/// O [theme], o [darkTheme] e o [themeMode] funcionam como os do `MaterialApp`.
Future<Submission?> showNegoAngoFlow(
  BuildContext context, {
  required String projectId,
  required String apiKey,
  required String apiPassword,
  required String baseUrl,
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

/// Faz o mesmo que o `showModalBottomSheet`, mas funciona também em aplicações que ainda
/// usam o `flutter/material.dart` antigo. O original só encontra as traduções do seu pacote.
class BottomSheetRoute extends PopupRoute<void> {
  BottomSheetRoute({required this.builder});

  final WidgetBuilder builder;

  @override
  Color get barrierColor => Colors.black54;

  @override
  bool get barrierDismissible => true;

  @override
  String get barrierLabel => 'Fechar';

  @override
  Duration get transitionDuration => const Duration(milliseconds: 280);

  @override
  TickerFuture didPush() {
    super.didPush();
    return controller!.animateTo(1, curve: Curves.easeOutCubic);
  }

  @override
  Widget buildPage(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
  ) {
    final media = MediaQuery.of(context);
    final keyboard = media.viewInsets.bottom;
    final available = media.size.height - media.viewPadding.top;
    final height = available * 0.94;

    return SlideTransition(
      position: animation.drive(
        Tween(begin: const Offset(0, 1), end: Offset.zero),
      ),
      child: Align(
        alignment: Alignment.bottomCenter,
        child: GestureDetector(
          onVerticalDragUpdate: (details) =>
              controller!.value -= details.primaryDelta! / height,
          onVerticalDragEnd: (details) {
            final fast = details.velocity.pixelsPerSecond.dy > 700;
            if (fast || controller!.value < 0.7) {
              Navigator.of(context).pop();
            } else {
              controller!.forward();
            }
          },
          child: ClipRRect(
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
            child: Padding(
              // Encolhe o conteúdo quando o teclado abre.
              padding: EdgeInsets.only(bottom: keyboard),
              child: SizedBox(
                width: double.infinity,
                height: (height - keyboard).clamp(0, height),
                child: builder(context),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
