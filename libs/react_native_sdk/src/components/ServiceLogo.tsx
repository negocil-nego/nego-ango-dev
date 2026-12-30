import { Image, StyleSheet, View } from 'react-native';

/** Fundo branco fixo, porque os logótipos foram desenhados para fundos claros. */
export function ServiceLogo({
  logo,
  baseUrl,
  large = false,
}: {
  logo: string;
  baseUrl: string;
  /** Tamanho dos cartões, onde o logótipo fica sozinho na linha. */
  large?: boolean;
}) {
  const uri = logo.startsWith('/') ? baseUrl.replace(/\/+$/, '') + logo : logo;
  return (
    <View style={[styles.logo, large && styles.large]}>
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
  large: { width: 88, height: 56 },
  logoImage: { flex: 1 },
});
