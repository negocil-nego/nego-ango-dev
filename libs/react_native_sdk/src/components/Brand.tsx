import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { brandLogo } from './brandLogo';

/** A assinatura da plataforma, por baixo do nome do projecto. */
export function Brand() {
  const { colors } = useTheme();
  return (
    <View style={styles.brand}>
      <Image
        source={{ uri: brandLogo }}
        style={styles.logo}
        accessible={false}
      />
      <Text style={[styles.name, { color: colors.onInverseSurface }]}>
        Ovikele
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { width: 20, height: 20 },
  name: { fontSize: 13, fontWeight: '600', opacity: 0.8 },
});
