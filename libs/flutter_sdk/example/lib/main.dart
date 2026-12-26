import 'package:material_ui/material_ui.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

// Passe os valores ao arrancar, com --dart-define. Veja o README desta pasta.
const projectId = String.fromEnvironment('PROJECT_ID');
const apiKey = String.fromEnvironment('API_KEY');
const apiPassword = String.fromEnvironment('API_PASSWORD');
const baseUrl = String.fromEnvironment(
  'BASE_URL',
  defaultValue: 'http://localhost:8080',
);

void main() => runApp(const MaterialApp(home: HomePage()));

class HomePage extends StatelessWidget {
  const HomePage({super.key});

  Future<void> _open(BuildContext context) async {
    final submission = await showNegoAngoFlow(
      context,
      projectId: projectId,
      apiKey: apiKey,
      apiPassword: apiPassword,
      baseUrl: baseUrl,
      metadata: const {'origem': 'exemplo-flutter'},
    );
    if (submission == null || !context.mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Submissão ${submission.submissionId}')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('A minha aplicação')),
      body: Center(
        child: FilledButton(
          onPressed: () => _open(context),
          child: const Text('Pagar um serviço'),
        ),
      ),
    );
  }
}
