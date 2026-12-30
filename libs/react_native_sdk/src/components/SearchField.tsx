import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useTheme } from '../theme';

/** Campo que filtra os serviços enquanto se escreve. */
export function SearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { colors, components } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      accessibilityLabel="Pesquisar serviços"
      placeholder="Pesquisar serviços"
      placeholderTextColor={colors.onSurfaceVariant}
      value={value}
      onChangeText={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      autoCorrect={false}
      inputMode="search"
      returnKeyType="search"
      clearButtonMode="while-editing"
      selectionColor={colors.secondary}
      style={[
        styles.input,
        {
          color: colors.onSurface,
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        },
        components.input,
        focused && { borderColor: colors.secondary },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    fontSize: 16,
  },
});
