import { Animated, Pressable, StyleSheet } from 'react-native';

/** O fundo escuro por trás do bottom sheet. Tocar nele fecha. */
export function Backdrop({
  offset,
  onClose,
}: {
  offset: Animated.Value;
  onClose: () => void;
}) {
  return (
    <Animated.View
      style={[
        styles.backdrop,
        {
          opacity: offset.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),
        },
      ]}
    >
      <Pressable
        style={styles.fill}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        onPress={onClose}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.54)',
  },
});
