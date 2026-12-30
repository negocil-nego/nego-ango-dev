import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import type { FieldOption } from '../types';
import { RadioCard } from './RadioCard';

interface OptionListProps {
  options: FieldOption[];
  /** O que falta preencher antes de haver opções. */
  waiting?: string;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

/** As opções de um campo dos tipos select e switch. */
export function OptionList({
  options,
  waiting,
  label,
  value,
  disabled,
  onChange,
}: OptionListProps) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.options}
    >
      {waiting && (
        <Text style={{ color: colors.onSurfaceVariant }}>{waiting}</Text>
      )}
      {options.map((option) => (
        <RadioCard
          key={option.value}
          label={option.label}
          selected={option.value === value}
          disabled={disabled}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: 10 },
});
