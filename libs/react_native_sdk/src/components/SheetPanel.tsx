import type { ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface SheetPanelProps {
  /** 0 é aberto, 1 é fechado. */
  offset: Animated.Value;
  height: number;
  marginTop: number;
  children: ReactNode;
}

/** O painel que sobe a partir do fundo e encolhe quando o teclado abre. */
export function SheetPanel({
  offset,
  height,
  marginTop,
  children,
}: SheetPanelProps) {
  const { colors } = useTheme();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={styles.bottom}
      pointerEvents="box-none"
    >
      <Animated.View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.inverseSurface,
            // Uma margem, e não uma altura máxima: com o teclado aberto, o
            // painel encolhe em vez de subir para trás da barra de estado.
            marginTop,
            transform: [
              {
                translateY: offset.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, height],
                }),
              },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
