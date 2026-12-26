import 'dart:math';

import 'package:material_ui/material_ui.dart';

import 'client.dart';
import 'models.dart';
import 'theme.dart';
import 'validation.dart';
import 'widgets.dart';

typedef SubmitForm = Future<Submission> Function(
  ServiceForm form,
  Map<String, String> values,
  String idempotencyKey,
);

/// Segunda tela: o formulário do serviço. Se houver vários, escolhe-se no topo.
class FormScreen extends StatefulWidget {
  const FormScreen({
    super.key,
    required this.theme,
    required this.service,
    required this.baseUrl,
    required this.onSubmit,
    required this.onDone,
    this.onError,
  });

  final NegoAngoTheme theme;
  final Service service;
  final String baseUrl;
  final SubmitForm onSubmit;
  final ValueChanged<Submission> onDone;
  final ValueChanged<NegoAngoException>? onError;

  @override
  State<FormScreen> createState() => _FormScreenState();
}

class _FormScreenState extends State<FormScreen> {
  late ServiceForm? _form = widget.service.forms.firstOrNull;
  final Map<String, TextEditingController> _controllers = {};
  Map<String, String> _errors = {};
  String? _failure;
  bool _sending = false;

  /// Repetir o mesmo envio usa a mesma chave, para o backend não o registar duas vezes.
  String? _idempotencyKey;

  @override
  void dispose() {
    for (final controller in _controllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  /// O valor de cada campo fica guardado ao trocar de formulário e voltar.
  TextEditingController _controller(FormFieldInfo field) =>
      _controllers.putIfAbsent(
        '${_form!.id}:${field.id}',
        () => TextEditingController(text: field.value),
      );

  void _choose(ServiceForm form) => setState(() {
    _form = form;
    _errors = {};
    _failure = null;
    _idempotencyKey = null;
  });

  void _changed(FormFieldInfo field) => setState(() {
    _idempotencyKey = null;
    _errors = {..._errors}..remove(field.key);
    _failure = null;
  });

  Future<void> _submit() async {
    final form = _form!;
    final errors = <String, String>{};
    final values = <String, String>{};
    for (final field in form.fields) {
      final raw = _controller(field).text;
      final message = validateField(field, raw);
      if (message != null) errors[field.key] = message;
      values[field.key] = normalizeValue(field, raw);
    }
    setState(() {
      _errors = errors;
      _failure = errors.isEmpty ? null : 'Verifique os campos assinalados.';
      _sending = errors.isEmpty;
    });
    if (errors.isNotEmpty) return;

    try {
      final key = _idempotencyKey ??= _newIdempotencyKey();
      final submission = await widget.onSubmit(form, values, key);
      if (mounted) widget.onDone(submission);
    } on NegoAngoException catch (error) {
      if (!mounted) return;
      setState(() {
        _errors = error.fieldErrors;
        _failure = error.message;
      });
      widget.onError?.call(error);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = widget.theme;
    final service = widget.service;
    final form = _form;

    return ListView(
      padding: sheetPadding(context),
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      children: [
        Row(
          spacing: 14,
          children: [
            if (service.logo != null)
              ServiceLogo(logo: service.logo!, baseUrl: widget.baseUrl),
            Expanded(
              child: ScreenTitle(
                theme: theme,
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
                theme: theme,
                label: item.name,
                selected: item == form,
                onTap: _sending ? null : () => _choose(item),
              ),
            ),
        ],
        if (form != null) ...[
          const SizedBox(height: 24),
          for (final field in form.fields)
            Padding(
              padding: const EdgeInsets.only(bottom: 20),
              child: FormFieldView(
                key: ValueKey('${form.id}:${field.id}'),
                theme: theme,
                field: field,
                controller: _controller(field),
                error: _errors[field.key],
                enabled: !_sending,
                onChanged: () => _changed(field),
              ),
            ),
          if (_failure != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Semantics(
                liveRegion: true,
                child: Text(
                  _failure!,
                  style: TextStyle(color: theme.error, fontSize: 15),
                ),
              ),
            ),
          FilledButton(
            onPressed: _sending ? null : _submit,
            style: FilledButton.styleFrom(
              backgroundColor: theme.header,
              foregroundColor: Colors.white,
              shape: const StadiumBorder(),
              minimumSize: const Size.fromHeight(54),
              textStyle: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
            child: Text(_sending ? 'A enviar…' : 'Enviar'),
          ),
        ],
      ],
    );
  }
}

class FormFieldView extends StatelessWidget {
  const FormFieldView({
    super.key,
    required this.theme,
    required this.field,
    required this.controller,
    required this.enabled,
    required this.onChanged,
    this.error,
  });

  final NegoAngoTheme theme;
  final FormFieldInfo field;
  final TextEditingController controller;
  final bool enabled;
  final VoidCallback onChanged;
  final String? error;

  @override
  Widget build(BuildContext context) {
    final label = field.required ? field.name : '${field.name} (opcional)';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(
          child: Text(
            label,
            style: TextStyle(
              color: theme.text,
              fontSize: 15,
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
        const SizedBox(height: 8),
        if (field.type == FieldType.select)
          Semantics(container: true, label: label, child: _options())
        else
          Semantics(label: label, child: _input()),
        if (field.helpText != null) _note(field.helpText!, theme.muted),
        if (error != null) _note(error!, theme.error),
      ],
    );
  }

  Widget _note(String text, Color color) => Padding(
    padding: const EdgeInsets.only(top: 6),
    child: Text(text, style: TextStyle(color: color, fontSize: 13)),
  );

  Widget _options() => Column(
    spacing: 10,
    children: [
      for (final option in field.options)
        RadioCard(
          theme: theme,
          label: option.label,
          selected: controller.text == option.value,
          onTap: enabled
              ? () {
                  controller.text = option.value;
                  onChanged();
                }
              : null,
        ),
    ],
  );

  Widget _input() {
    OutlineInputBorder border(Color color) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: BorderSide(color: color, width: 1.5),
    );
    final idle = border(error == null ? theme.card : theme.error);

    return TextField(
      controller: controller,
      enabled: enabled,
      onChanged: (_) => onChanged(),
      autocorrect: false,
      textInputAction: TextInputAction.next,
      keyboardType: field.type == FieldType.text
          ? TextInputType.text
          : TextInputType.numberWithOptions(
              decimal: true,
              signed: field.type == FieldType.number,
            ),
      style: TextStyle(color: theme.text, fontSize: 16),
      decoration: InputDecoration(
        filled: true,
        fillColor: theme.card,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 18,
        ),
        enabledBorder: idle,
        disabledBorder: idle,
        focusedBorder: border(theme.accent),
      ),
    );
  }
}

String _newIdempotencyKey() {
  final random = Random.secure();
  return [
    for (var i = 0; i < 16; i++)
      random.nextInt(256).toRadixString(16).padLeft(2, '0'),
  ].join();
}
