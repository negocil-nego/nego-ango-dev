import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MessageView } from '../components/MessageView';
import { SearchField } from '../components/SearchField';
import { ServiceCard } from '../components/ServiceCard';
import { screenPadding } from '../components/screenPadding';
import { searchServices } from '../search';
import { useTheme } from '../theme';
import type { Service, ServiceGroup } from '../types';

interface ServiceListProps {
  groups: ServiceGroup[];
  baseUrl: string;
  onSelect: (service: Service) => void;
}

/** Primeira tela: a pesquisa e os serviços, separados por grupo. */
export function ServiceList({ groups, baseUrl, onSelect }: ServiceListProps) {
  const { colors, components } = useTheme();
  const [search, setSearch] = useState('');
  const visible = searchServices(groups, search);

  if (groups.every(({ services }) => services.length === 0)) {
    return (
      <MessageView
        symbol="…"
        title="Ainda não há serviços"
        message="Este projecto ainda não tem serviços disponíveis."
      />
    );
  }

  return (
    // Com o teclado aberto, o primeiro toque já abre o serviço.
    <ScrollView
      contentContainerStyle={screenPadding}
      keyboardShouldPersistTaps="handled"
    >
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.onSurface }, components.title]}
      >
        Serviços
      </Text>
      <SearchField value={search} onChange={setSearch} />
      {visible.length === 0 && (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.empty, { color: colors.onSurfaceVariant }]}
        >
          Nenhum serviço encontrado.
        </Text>
      )}
      {visible.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text
            accessibilityRole="header"
            style={[styles.groupName, { color: colors.onSurfaceVariant }]}
          >
            {group.name}
          </Text>
          <View style={styles.grid}>
            {group.services.map((service) => (
              <View key={service.id} style={styles.cell}>
                <ServiceCard
                  service={service}
                  baseUrl={baseUrl}
                  onPress={() => onSelect(service)}
                />
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '600' },
  empty: { marginTop: 32, fontSize: 15, textAlign: 'center' },
  group: { marginTop: 24 },
  groupName: { fontSize: 16, marginBottom: 12 },
  // A margem negativa anula o espaço dos cartões nas pontas.
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -6 },
  cell: { width: '50%', padding: 6 },
});
