import { Image, StyleSheet, View } from 'react-native';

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

const styles = StyleSheet.create({
  logo: {
    width: 48,
    height: 40,
    padding: 4,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  logoImage: { flex: 1 },
});
