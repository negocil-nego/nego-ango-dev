import 'package:material_ui/material_ui.dart';

import '../client/errors.dart';
import '../models/models.dart';
import '../widgets/text_styles.dart';
import 'failure_text.dart';
import 'form_fields.dart';
import 'form_header.dart';
import 'form_screen.dart';
import 'form_values.dart';
import 'idempotency_key.dart';
import 'submit_button.dart';

/// O que está preenchido no formulário, os erros e o envio.
class FormScreenState extends State<FormScreen> {
  late ServiceForm? _form = widget.service.forms.firstOrNull;
  final _values = FormValues();
  Map<String, String> _errors = {};
  String? _failure;
  bool _sending = false;

  /// Repetir o mesmo envio usa a mesma chave, para o backend não o registar duas vezes.
  String? _idempotencyKey;

  @override
  void dispose() {
    _values.dispose();
    super.dispose();
  }

  void _choose(ServiceForm form) => setState(() {
    _form = form;
    _errors = {};
    _failure = null;
    _idempotencyKey = null;
  });

  void _changed(FormFieldInfo field) => setState(() {
    final cleared = _values.clearStaleChoices(_form!)..add(field.key);
    _errors = {..._errors}..removeWhere((key, _) => cleared.contains(key));
    _failure = _idempotencyKey = null;
  });

  Future<void> _submit() async {
    final form = _form!;
    final (:errors, :values) = _values.check(form);
    setState(() {
      _errors = errors;
      _failure = errors.isEmpty ? null : 'Verifique os campos assinalados.';
      _sending = errors.isEmpty;
    });
    if (errors.isNotEmpty) return;

    try {
      final key = _idempotencyKey ??= newIdempotencyKey();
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
    final service = widget.service;
    final form = _form;
    return ListView(
      padding: sheetPadding(context),
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      children: [
        FormHeader(
          service: service,
          form: form,
          baseUrl: widget.baseUrl,
          onChoose: _sending ? null : _choose,
        ),
        if (form != null) ...[
          const SizedBox(height: 24),
          FormFields(
            form: form,
            values: _values,
            errors: _errors,
            enabled: !_sending,
            onChanged: _changed,
          ),
          if (_failure != null) FailureText(_failure!),
          SubmitButton(service, sending: _sending, onPressed: _submit),
        ],
      ],
    );
  }
}
