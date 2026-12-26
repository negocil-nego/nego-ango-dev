import type { ReactNode } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from './theme';

/** O espaço em baixo deixa livre a barra de gestos do telemóvel. */
export const screenPadding = {
  paddingHorizontal: 20,
  paddingTop: 28,
  paddingBottom: 56,
};

export function ScreenTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const { colors, components } = useTheme();
  return (
    <View style={styles.titles}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.onSurface }, components.title]}
      >
        {title}
      </Text>
      <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
        {subtitle}
      </Text>
    </View>
  );
}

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
        styles.card,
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
        styles.card,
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

/** Fundo branco fixo, porque os logótipos foram desenhados para fundos claros. */
export function ServiceLogo({
  logo,
  baseUrl,
}: {
  logo: string;
  baseUrl: string;
}) {
  const uri = logo.startsWith('/') ? baseUrl.replace(/\/+$/, '') + logo : logo;
  return (
    <View style={styles.logo}>
      <Image
        source={{ uri }}
        resizeMode="contain"
        style={styles.logoImage}
        accessible={false}
      />
    </View>
  );
}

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
  const { colors, components } = useTheme();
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
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={[
            styles.outline,
            { borderColor: colors.secondary },
            components.outlinedButton?.container,
          ]}
        >
          <Text
            style={[
              styles.outlineText,
              { color: colors.onSurface },
              components.outlinedButton?.text,
            ]}
          >
            {action}
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  titles: { flexShrink: 1, gap: 4 },
  title: { fontSize: 22, fontWeight: '600' },
  subtitle: { fontSize: 15, lineHeight: 21 },
  card: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  stretch: { flexGrow: 1 },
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
  logo: {
    width: 48,
    height: 40,
    padding: 4,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  logoImage: { flex: 1 },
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
  outline: {
    minWidth: 220,
    minHeight: 52,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { fontSize: 16, fontWeight: '600' },
});
