import { StyleSheet, View } from 'react-native';
import type { FormField } from '../types';
import { RadioCard } from './RadioCard';

interface OptionListProps {
  field: FormField;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

/** As opções de um campo do tipo lista. */
export function OptionList({
  field,
  label,
  value,
  disabled,
  onChange,
}: OptionListProps) {
  return (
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
  );
}

const styles = StyleSheet.create({
  options: { gap: 10 },
});
