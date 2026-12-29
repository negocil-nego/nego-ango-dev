import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { GestureResponderHandlers } from 'react-native';
import { useTheme } from '../theme';
import { Brand } from './Brand';

interface SheetHeaderProps {
  title: string;
  /** Sem valor, o botão "Voltar" não aparece. */
  onBack?: () => void;
  onClose: () => void;
  /** Permite arrastar o bottom sheet pelo cabeçalho. */
  dragHandlers: GestureResponderHandlers;
}

/** Cabeçalho do bottom sheet: pega, voltar, nome do projecto, marca e fechar. */
export function SheetHeader({
  title,
  onBack,
  onClose,
  dragHandlers,
}: SheetHeaderProps) {
  const { colors, components } = useTheme();
  const foreground = { color: colors.onInverseSurface };
  const layer = { backgroundColor: colors.onInverseSurface };

  return (
    <View {...dragHandlers} style={components.appBar}>
      <View style={[styles.handle, layer]} />
      <View style={styles.header}>
        <View style={styles.side}>
          {onBack && (
            <Pressable accessibilityRole="button" hitSlop={12} onPress={onBack}>
              <Text style={[styles.headerText, foreground]}>‹ Voltar</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.center}>
          {title !== '' && (
            <Text style={[styles.title, foreground]} numberOfLines={1}>
              {title}
            </Text>
          )}
          <Brand />
        </View>
        <View style={[styles.side, styles.end]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            hitSlop={12}
            onPress={onClose}
          >
            <Text style={[styles.headerText, foreground]}>✕</Text>
          </Pressable>
        </View>
      </View>
      <View style={[styles.layer, layer]} />
    </View>
  );
}

const styles = StyleSheet.create({
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    marginTop: 10,
    borderRadius: 2,
    opacity: 0.4,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  side: { flex: 1, alignItems: 'flex-start' },
  end: { alignItems: 'flex-end' },
  headerText: { fontSize: 16 },
  center: { maxWidth: '55%', alignItems: 'center', gap: 4 },
  title: { fontSize: 16, fontWeight: '600' },
  layer: {
    height: 10,
    marginHorizontal: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    opacity: 0.24,
  },
});
