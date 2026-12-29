import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { cardStyles } from './cardStyles';

/** Uma opção de uma lista em que só se escolhe uma. */
export function RadioCard({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const { colors, components } = useTheme();
  const color = selected ? colors.secondary : colors.onSurfaceVariant;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        cardStyles.card,
        {
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        },
        components.card,
        selected && {
          backgroundColor: colors.surface,
          borderColor: colors.secondary,
        },
      ]}
    >
      <View style={[styles.radio, { borderColor: color }]}>
        {selected && <View style={[styles.dot, { backgroundColor: color }]} />}
      </View>
      <Text style={[styles.radioLabel, { color: colors.onSurface }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  radioLabel: { flex: 1, fontSize: 16 },
});
