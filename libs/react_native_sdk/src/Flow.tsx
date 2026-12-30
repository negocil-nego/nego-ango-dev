import { useCallback, useImperativeHandle, useMemo, useState } from 'react';
import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import type { GestureResponderHandlers } from 'react-native';
import { createClient } from './client';
import type { NegoAngoError } from './client';
import { SheetHeader } from './components/SheetHeader';
import { useProject } from './hooks/useProject';
import { FlowContent } from './screens/FlowContent';
import { useTheme } from './theme';
import type { Credentials, Project, Service, Submission } from './types';

interface FlowProps extends Credentials {
  baseUrl?: string;
  metadata?: Record<string, string>;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
  onClose: () => void;
  /** Volta aos serviços. Devolve false quando já lá está. */
  goBack: RefObject<(() => boolean) | null>;
  /** Permite arrastar o bottom sheet pelo cabeçalho. */
  dragHandlers: GestureResponderHandlers;
}

/** Carrega o projecto e guarda o passo em que a pessoa está. */
export function Flow({
  projectId,
  apiKey,
  apiPassword,
  baseUrl,
  metadata,
  onLoaded,
  onSubmitted,
  onError,
  onClose,
  goBack,
  dragHandlers,
}: FlowProps) {
  const { colors } = useTheme();
  const client = useMemo(
    () => createClient({ projectId, apiKey, apiPassword, baseUrl }),
    [projectId, apiKey, apiPassword, baseUrl]
  );
  const { state, retry } = useProject(client, { onLoaded, onError });
  const [service, setService] = useState<Service | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const showServices = useCallback(() => {
    setService(null);
    setSubmitted(false);
  }, []);

  useImperativeHandle(
    goBack,
    () => () => {
      if (service) showServices();
      return service !== null;
    },
    [service, showServices]
  );

  return (
    <>
      <SheetHeader
        title={state.status === 'ready' ? state.project.name : ''}
        onBack={service ? showServices : undefined}
        onClose={onClose}
        dragHandlers={dragHandlers}
      />
      <View style={[styles.body, { backgroundColor: colors.surface }]}>
        <FlowContent
          client={client}
          // Os logótipos já trazem o endereço completo.
          baseUrl=""
          metadata={metadata}
          state={state}
          service={service}
          submitted={submitted}
          retry={retry}
          onSelect={setService}
          onRestart={showServices}
          onDone={(submission) => {
            setSubmitted(true);
            onSubmitted?.(submission);
          }}
          onError={onError}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
});
