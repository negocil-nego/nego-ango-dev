import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import type { FormField } from '../types';
import { OptionList } from './OptionList';
import { TextField } from './TextField';

/** Um campo do formulário: nome, controlo, ajuda e erro. */
export function Field({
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
  const { colors } = useTheme();
  const label = field.required ? field.name : `${field.name} (opcional)`;

  return (
    <View>
      <Text style={[styles.label, { color: colors.onSurface }]}>{label}</Text>
      {field.type === 'select' ? (
        <OptionList
          field={field}
          label={label}
          value={value}
          disabled={disabled}
          onChange={onChange}
        />
      ) : (
        <TextField
          field={field}
          label={label}
          value={value}
          invalid={error !== undefined}
          disabled={disabled}
          onChange={onChange}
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
  label: { fontSize: 15, fontWeight: '500', marginBottom: 8 },
  note: { marginTop: 6, fontSize: 13 },
});
