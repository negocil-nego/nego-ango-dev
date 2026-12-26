import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { asNegoAngoError } from './client';
import type { NegoAngoError } from './client';
import {
  RadioCard,
  ScreenTitle,
  ServiceLogo,
  screenPadding,
} from './components';
import { useTheme } from './theme';
import type { FormField, Service, ServiceForm, Submission } from './types';
import { normalizeValue, validateField } from './validation';

interface FormScreenProps {
  service: Service;
  baseUrl: string;
  onSubmit: (
    formId: string,
    values: Record<string, string>,
    idempotencyKey: string
  ) => Promise<Submission>;
  onDone: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Só tem de ser única, não secreta. O Hermes não traz o crypto.getRandomValues. */
function createIdempotencyKey(): string {
  const random = () => Math.random().toString(36).slice(2, 12);
  return `${Date.now().toString(36)}-${random()}-${random()}`;
}

/** Segunda tela: o formulário do serviço. Se houver vários, escolhe-se no topo. */
export function FormScreen({ service, baseUrl, ...rest }: FormScreenProps) {
  const [form, setForm] = useState(service.forms[0]);
  const [sending, setSending] = useState(false);
  const several = service.forms.length > 1;

  let subtitle = 'Este serviço ainda não tem formulários.';
  if (several) subtitle = 'Escolha o tipo de pedido e preencha os dados.';
  else if (form) subtitle = form.name;

  return (
    <ScrollView
      contentContainerStyle={screenPadding}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={styles.heading}>
        {service.logo && <ServiceLogo logo={service.logo} baseUrl={baseUrl} />}
        <ScreenTitle title={service.name} subtitle={subtitle} />
      </View>
      {several && (
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {service.forms.map((item) => (
            <RadioCard
              key={item.id}
              label={item.name}
              selected={item.id === form?.id}
              disabled={sending}
              onPress={() => setForm(item)}
            />
          ))}
        </View>
      )}
      {form && (
        <FormView
          key={form.id}
          form={form}
          sending={sending}
          onSendingChange={setSending}
          {...rest}
        />
      )}
    </ScrollView>
  );
}

interface FormViewProps extends Omit<FormScreenProps, 'service' | 'baseUrl'> {
  form: ServiceForm;
  sending: boolean;
  onSendingChange: (sending: boolean) => void;
}

function FormView({
  form,
  sending,
  onSendingChange,
  onSubmit,
  onDone,
  onError,
}: FormViewProps) {
  const { colors, components } = useTheme();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      form.fields.map((field) => [field.key, field.value ?? ''])
    )
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);

  // Repetir o mesmo envio usa a mesma chave, para o backend não o registar duas vezes.
  const idempotencyKey = useRef<string | null>(null);
  const sendingRef = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function change(key: string, value: string) {
    idempotencyKey.current = null;
    setValues((current) => ({ ...current, [key]: value }));
    setErrors(({ [key]: _removed, ...others }) => others);
    setFailure(null);
  }

  async function submit() {
    if (sendingRef.current) return;

    const found: Record<string, string> = {};
    const clean: Record<string, string> = {};
    for (const field of form.fields) {
      const raw = values[field.key] ?? '';
      const message = validateField(field, raw);
      if (message) found[field.key] = message;
      clean[field.key] = normalizeValue(field, raw);
    }
    const valid = Object.keys(found).length === 0;
    setErrors(found);
    setFailure(valid ? null : 'Verifique os campos assinalados.');
    if (!valid) return;

    idempotencyKey.current ??= createIdempotencyKey();
    sendingRef.current = true;
    onSendingChange(true);
    try {
      const submission = await onSubmit(form.id, clean, idempotencyKey.current);
      if (mounted.current) onDone(submission);
    } catch (reason) {
      if (!mounted.current) return;
      const error = asNegoAngoError(reason);
      setErrors(error.fieldErrors);
      setFailure(error.message);
      onError?.(error);
    } finally {
      sendingRef.current = false;
      if (mounted.current) onSendingChange(false);
    }
  }

  return (
    <View style={styles.form}>
      {form.fields.map((field) => (
        <FieldView
          key={field.id}
          field={field}
          value={values[field.key] ?? ''}
          error={errors[field.key]}
          disabled={sending}
          onChange={(value) => change(field.key, value)}
        />
      ))}
      {failure && (
        <Text
          accessibilityRole="alert"
          style={[styles.failure, { color: colors.error }]}
        >
          {failure}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: sending }}
        disabled={sending}
        onPress={submit}
        style={[
          styles.submit,
          { backgroundColor: colors.primary },
          components.filledButton?.container,
          sending && styles.sending,
        ]}
      >
        <Text
          style={[
            styles.submitText,
            { color: colors.onPrimary },
            components.filledButton?.text,
          ]}
        >
          {sending ? 'A enviar…' : 'Enviar'}
        </Text>
      </Pressable>
    </View>
  );
}

function FieldView({
  field,
  value,
  error,
  disabled,
  onChange,
}: {
  field: FormField;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { colors, components } = useTheme();
  const [focused, setFocused] = useState(false);
  const label = field.required ? field.name : `${field.name} (opcional)`;

  return (
    <View>
      <Text style={[styles.label, { color: colors.onSurface }]}>{label}</Text>
      {field.type === 'select' ? (
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={label}
          style={styles.options}
        >
          {field.options?.map((option) => (
            <RadioCard
              key={option.value}
              label={option.label}
              selected={option.value === value}
              disabled={disabled}
              onPress={() => onChange(option.value)}
            />
          ))}
        </View>
      ) : (
        <TextInput
          accessibilityLabel={label}
          value={value}
          editable={!disabled}
          onChangeText={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCorrect={false}
          selectionColor={colors.secondary}
          // O teclado decimal do iOS não tem o sinal menos.
          inputMode={field.type === 'amount' ? 'decimal' : 'text'}
          style={[
            styles.input,
            { color: colors.onSurface, borderColor: colors.outlineVariant },
            components.input,
            error !== undefined && { borderColor: colors.error },
            focused && { borderColor: colors.secondary },
          ]}
        />
      )}
      {field.helpText && (
        <Text style={[styles.note, { color: colors.onSurfaceVariant }]}>
          {field.helpText}
        </Text>
      )}
      {error && (
        <Text style={[styles.note, { color: colors.error }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  choices: { gap: 10, marginTop: 24 },
  form: { gap: 20, marginTop: 24 },
  label: { fontSize: 15, fontWeight: '500', marginBottom: 8 },
  options: { gap: 10 },
  input: {
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 16,
  },
  note: { marginTop: 6, fontSize: 13 },
  failure: { fontSize: 15 },
  submit: {
    minHeight: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sending: { opacity: 0.6 },
  submitText: { fontSize: 16, fontWeight: '600' },
});
