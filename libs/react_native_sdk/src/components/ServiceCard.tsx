import { StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme';
import type { Service } from '../types';
import { ChoiceCard } from './ChoiceCard';
import { ServiceLogo } from './ServiceLogo';

/** Um serviço: o logótipo em cima e, por baixo, o nome centrado numa só linha. */
export function ServiceCard({
  service,
  baseUrl,
  onPress,
}: {
  service: Service;
  baseUrl: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <ChoiceCard onPress={onPress} style={styles.card}>
      {service.logo && (
        <ServiceLogo logo={service.logo} baseUrl={baseUrl} large />
      )}
      {/* Um nome longo acaba em reticências; o leitor de ecrã lê-o inteiro. */}
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[styles.name, { color: colors.onSurface }]}
      >
        {service.name}
      </Text>
    </ChoiceCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  name: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '500',
  },
});
