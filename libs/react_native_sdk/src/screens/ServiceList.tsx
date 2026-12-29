import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from '../components/ChoiceCard';
import { MessageView } from '../components/MessageView';
import { ScreenTitle } from '../components/ScreenTitle';
import { ServiceLogo } from '../components/ServiceLogo';
import { screenPadding } from '../components/screenPadding';
import { useTheme } from '../theme';
import type { Service, ServiceGroup } from '../types';

interface ServiceListProps {
  groups: ServiceGroup[];
  baseUrl: string;
  onSelect: (service: Service) => void;
}

/** Primeira tela: os serviços, separados por grupo. */
export function ServiceList({ groups, baseUrl, onSelect }: ServiceListProps) {
  const { colors } = useTheme();
  const visible = groups.filter(({ services }) => services.length > 0);

  if (visible.length === 0) {
    return (
      <MessageView
        symbol="…"
        title="Ainda não há serviços"
        message="Este projecto ainda não tem serviços disponíveis."
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={screenPadding}>
      <ScreenTitle
        title="O que pretende fazer?"
        subtitle="Escolha um serviço para preencher o pedido."
      />
      {visible.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text
            accessibilityRole="header"
            style={[styles.groupName, { color: colors.onSurface }]}
          >
            {group.name}
          </Text>
          <View style={styles.grid}>
            {group.services.map((service) => (
              <View key={service.id} style={styles.cell}>
                <ChoiceCard onPress={() => onSelect(service)}>
                  {service.logo && (
                    <ServiceLogo logo={service.logo} baseUrl={baseUrl} />
                  )}
                  <Text
                    style={[styles.serviceName, { color: colors.onSurface }]}
                  >
                    {service.name}
                  </Text>
                </ChoiceCard>
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: 28 },
  groupName: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  // A margem negativa anula o espaço dos cartões nas pontas.
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -6 },
  cell: { width: '50%', padding: 6 },
  serviceName: { flex: 1, fontSize: 15, lineHeight: 19 },
});
