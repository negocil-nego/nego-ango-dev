import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';
import type { NegoAngoError } from './client';
import { Flow } from './Flow';
import { ThemeContext, darkTheme, lightTheme } from './theme';
import type { NegoAngoTheme, ThemeMode } from './theme';
import type { Project, Submission } from './types';

export interface NegoAngoSheetProps {
  /** Abre e fecha o bottom sheet. */
  visible: boolean;
  /** Chamado quando a pessoa fecha. Ponha aqui `visible` a false. */
  onClose: () => void;
  projectId: string;
  apiKey: string;
  /** Senha gerada com a chave do projecto. Nunca a senha da sua conta. */
  apiPassword: string;
  /** Endereço do backend da plataforma. */
  baseUrl: string;
  /** Dados seus, devolvidos no webhook junto com a submissão. */
  metadata?: Record<string, string>;
  /** Tema do modo claro. Crie um com o `createTheme`. */
  theme?: NegoAngoTheme;
  /** Tema do modo escuro. */
  darkTheme?: NegoAngoTheme;
  /** Claro por omissão. Com `system`, segue o telemóvel. */
  themeMode?: ThemeMode;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Mostra os serviços do projecto num bottom sheet. */
export function NegoAngoSheet({
  visible,
  onClose,
  theme = lightTheme,
  darkTheme: dark = darkTheme,
  themeMode = 'light',
  ...flow
}: NegoAngoSheetProps) {
  const window = useWindowDimensions();
  const sheetHeight = window.height * 0.92;

  // Continua montado até a animação de saída acabar.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  /** 0 é aberto, 1 é fechado. */
  const [offset] = useState(() => new Animated.Value(1));
  const goBack = useRef<(() => boolean) | null>(null);

  useEffect(() => {
    if (!mounted) return;
    const animation = Animated.timing(offset, {
      toValue: visible ? 0 : 1,
      duration: visible ? 280 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, mounted, offset]);

  const drag = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, { dx, dy }) =>
          dy > 6 && dy > Math.abs(dx),
        onPanResponderMove: (_, { dy }) =>
          offset.setValue(Math.max(0, dy / sheetHeight)),
        onPanResponderRelease: (_, { dy, vy }) => {
          if (dy > sheetHeight * 0.3 || vy > 0.8) onClose();
          else
            Animated.spring(offset, {
              toValue: 0,
              bounciness: 0,
              useNativeDriver: true,
            }).start();
        },
      }),
    [offset, onClose, sheetHeight]
  );

  const systemIsDark = useColorScheme() === 'dark';
  const isDark =
    themeMode === 'dark' || (themeMode === 'system' && systemIsDark);
  const selected = isDark ? dark : theme;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      // O botão "voltar" do Android regressa aos serviços antes de fechar.
      onRequestClose={() => {
        if (!goBack.current?.()) onClose();
      }}
    >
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
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.bottom}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.sheet,
            {
              backgroundColor: selected.colors.inverseSurface,
              // Uma margem, e não uma altura máxima: com o teclado aberto, o
              // painel encolhe em vez de subir para trás da barra de estado.
              marginTop: window.height - sheetHeight,
              transform: [
                {
                  translateY: offset.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, sheetHeight],
                  }),
                },
              ],
            },
          ]}
        >
          <ThemeContext value={selected}>
            <Flow
              {...flow}
              goBack={goBack}
              onClose={onClose}
              dragHandlers={drag.panHandlers}
            />
          </ThemeContext>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.54)',
  },
  bottom: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
