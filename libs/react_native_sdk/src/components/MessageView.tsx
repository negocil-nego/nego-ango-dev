import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { OutlinedButton } from './OutlinedButton';

/** Mensagem ao centro, para a confirmação, os erros e a lista vazia. */
export function MessageView({
  symbol,
  title,
  message,
  action,
  onAction,
}: {
  symbol: string;
  title: string;
  message: string;
  action?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.message}>
      <View
        style={[styles.symbol, { borderColor: colors.secondary }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Text style={[styles.symbolText, { color: colors.secondary }]}>
          {symbol}
        </Text>
      </View>
      <View accessibilityLiveRegion="polite">
        <Text
          style={[
            styles.messageTitle,
            styles.center,
            { color: colors.onSurface },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.subtitle,
            styles.center,
            { color: colors.onSurfaceVariant },
          ]}
        >
          {message}
        </Text>
      </View>
      {action && <OutlinedButton label={action} onPress={onAction} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: 15, lineHeight: 21 },
  message: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    padding: 28,
  },
  symbol: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: { fontSize: 28, fontWeight: '600' },
  messageTitle: { fontSize: 20, fontWeight: '600', marginBottom: 6 },
  center: { textAlign: 'center' },
});
