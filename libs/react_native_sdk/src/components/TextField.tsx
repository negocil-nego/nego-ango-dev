import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useTheme } from '../theme';
import type { FormField } from '../types';

interface TextFieldProps {
  field: FormField;
  label: string;
  value: string;
  /** O que falta preencher antes deste campo. */
  waiting?: string;
  invalid: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}

/** Caixa de texto, com o teclado certo para o tipo do campo. */
export function TextField({
  field,
  label,
  value,
  waiting,
  invalid,
  disabled,
  onChange,
}: TextFieldProps) {
  const { colors, components } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      editable={!disabled && !waiting}
      placeholder={waiting}
      placeholderTextColor={colors.onSurfaceVariant}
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
        invalid && { borderColor: colors.error },
        waiting !== undefined && styles.waiting,
        focused && { borderColor: colors.secondary },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 16,
  },
  waiting: { opacity: 0.6 },
});
