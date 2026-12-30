import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { cardStyles } from './cardStyles';

/** Cartão que ganha um contorno enquanto se toca nele. */
export function ChoiceCard({
  children,
  onPress,
  style,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, components } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        cardStyles.card,
        styles.stretch,
        style,
        {
          backgroundColor: colors.surface,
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
