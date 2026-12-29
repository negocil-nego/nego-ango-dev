import { StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { SubmitButton } from '../components/SubmitButton';
import { useFormSubmission } from '../hooks/useFormSubmission';
import type { FormSubmissionOptions } from '../hooks/useFormSubmission';
import { useTheme } from '../theme';

export interface FormViewProps extends FormSubmissionOptions {
  sending: boolean;
}

/** Os campos de um formulário e o botão de envio. */
export function FormView({ sending, ...submission }: FormViewProps) {
  const { colors } = useTheme();
  const { values, states, errors, failure, change, submit } =
    useFormSubmission(submission);

  return (
    <View style={styles.form}>
      {submission.form.fields.map((field) => (
        <Field
          key={field.id}
          field={field}
          state={states.get(field.id)!}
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
      <SubmitButton sending={sending} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20, marginTop: 24 },
  failure: { fontSize: 15 },
});
