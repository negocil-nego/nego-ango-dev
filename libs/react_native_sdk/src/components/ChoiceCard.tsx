import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { cardStyles } from './cardStyles';

/** Cartão que ganha um contorno enquanto se toca nele. */
export function ChoiceCard({
  children,
  onPress,
}: {
  children: ReactNode;
  onPress: () => void;
}) {
  const { colors, components } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        cardStyles.card,
        styles.stretch,
        {
          backgroundColor: colors.surfaceContainer,
          borderColor: colors.outlineVariant,
        },
        components.card,
        pressed && { borderColor: colors.secondary },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stretch: { flexGrow: 1 },
});
