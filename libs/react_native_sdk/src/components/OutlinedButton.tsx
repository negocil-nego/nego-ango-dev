import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme';

/** Botão secundário, só com contorno. */
export function OutlinedButton({
  label,
  onPress,
}: {
  label: string;
  onPress?: () => void;
}) {
  const { colors, components } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.button,
        { borderColor: colors.secondary },
        components.outlinedButton?.container,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.onSurface },
          components.outlinedButton?.text,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 220,
    minHeight: 52,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 16, fontWeight: '600' },
});
