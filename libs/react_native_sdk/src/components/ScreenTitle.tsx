import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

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

const styles = StyleSheet.create({
  titles: { flexShrink: 1, gap: 4 },
  title: { fontSize: 22, fontWeight: '600' },
  subtitle: { fontSize: 15, lineHeight: 21 },
});
