import { ActivityIndicator, StyleSheet } from 'react-native';
import type { NegoAngoClient, NegoAngoError } from '../client';
import { MessageView } from '../components/MessageView';
import type { LoadState } from '../hooks/useProject';
import { useTheme } from '../theme';
import type { Service, Submission } from '../types';
import { FormScreen } from './FormScreen';
import { ServiceList } from './ServiceList';

interface FlowContentProps {
  client: NegoAngoClient;
  baseUrl: string;
  metadata?: Record<string, string>;
  state: LoadState;
  service: Service | null;
  submitted: boolean;
  retry: () => void;
  onSelect: (service: Service) => void;
  onRestart: () => void;
  onDone: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Escolhe a tela: a carregar, erro, serviços, confirmação ou formulário. */
export function FlowContent({
  client,
  baseUrl,
  metadata,
  state,
  service,
  submitted,
  retry,
  onSelect,
  onRestart,
  onDone,
  onError,
}: FlowContentProps) {
  const { colors } = useTheme();

  if (state.status === 'loading') {
    return (
      <ActivityIndicator
        style={styles.loading}
        size="large"
        color={colors.secondary}
        accessibilityLabel="A carregar"
      />
    );
  }
  if (state.status === 'failed') {
    return (
      <MessageView
        symbol="!"
        title="Não foi possível abrir"
        message={state.error.message}
        action="Tentar novamente"
        onAction={retry}
      />
    );
  }
  if (!service) {
    return (
      <ServiceList
        groups={state.project.groups}
        baseUrl={baseUrl}
        onSelect={onSelect}
      />
    );
  }
  if (submitted) {
    return (
      <MessageView
        symbol="✓"
        title="Pedido enviado"
        message={`Recebemos o seu pedido de ${service.name}.`}
        action="Fazer outro pedido"
        onAction={onRestart}
      />
    );
  }
  return (
    <FormScreen
      key={service.id}
      service={service}
      baseUrl={baseUrl}
      onSubmit={(formId, values, idempotencyKey) =>
        client.submit(
          { serviceId: service.id, formId, values, metadata },
          idempotencyKey
        )
      }
      onDone={onDone}
      onError={onError}
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1 },
});
