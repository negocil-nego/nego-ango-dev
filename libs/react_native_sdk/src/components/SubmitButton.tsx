import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme';

/** Botão principal do formulário. Fica bloqueado enquanto envia e em modo de teste. */
export function SubmitButton({
  sending,
  disabled = false,
  onPress,
}: {
  sending: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors, components } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: sending || disabled }}
      disabled={sending || disabled}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: colors.primary },
        components.filledButton?.container,
        sending && styles.sending,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.onPrimary },
          components.filledButton?.text,
        ]}
      >
        {sending ? 'A enviar…' : 'Enviar'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sending: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  text: { fontSize: 16, fontWeight: '600' },
});
