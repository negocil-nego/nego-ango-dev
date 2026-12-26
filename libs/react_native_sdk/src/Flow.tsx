import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { RefObject } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { GestureResponderHandlers } from 'react-native';
import { asNegoAngoError, createClient } from './client';
import type { NegoAngoError } from './client';
import { MessageView } from './components';
import { FormScreen } from './FormScreen';
import { ServiceList } from './ServiceList';
import { useTheme } from './theme';
import type { Project, Service, Submission } from './types';

interface FlowProps {
  projectId: string;
  apiKey: string;
  apiPassword: string;
  baseUrl: string;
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

type LoadState =
  | { status: 'loading' }
  | { status: 'failed'; error: NegoAngoError }
  | { status: 'ready'; project: Project };

/** Carrega o projecto e escolhe a tela: serviços, formulário ou confirmação. */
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
  const { colors, components } = useTheme();
  const client = useMemo(
    () => createClient({ projectId, apiKey, apiPassword, baseUrl }),
    [projectId, apiKey, apiPassword, baseUrl]
  );
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [service, setService] = useState<Service | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const callbacks = useRef({ onLoaded, onError });
  useEffect(() => {
    callbacks.current = { onLoaded, onError };
  });

  useEffect(() => {
    const controller = new AbortController();
    client.getProject(controller.signal).then(
      (project) => {
        if (controller.signal.aborted) return;
        setState({ status: 'ready', project });
        callbacks.current.onLoaded?.(project);
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        const error = asNegoAngoError(reason);
        setState({ status: 'failed', error });
        callbacks.current.onError?.(error);
      }
    );
    return () => controller.abort();
  }, [client, attempt]);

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

  function content() {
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
          onAction={() => {
            setState({ status: 'loading' });
            setAttempt((current) => current + 1);
          }}
        />
      );
    }
    if (!service) {
      return (
        <ServiceList
          groups={state.project.groups}
          baseUrl={baseUrl}
          onSelect={setService}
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
          onAction={showServices}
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
        onDone={(submission) => {
          setSubmitted(true);
          onSubmitted?.(submission);
        }}
        onError={onError}
      />
    );
  }

  const foreground = { color: colors.onInverseSurface };
  const layer = { backgroundColor: colors.onInverseSurface };

  return (
    <>
      <View {...dragHandlers} style={components.appBar}>
        <View style={[styles.handle, layer]} />
        <View style={styles.header}>
          <View style={styles.side}>
            {service && (
              <Pressable
                accessibilityRole="button"
                hitSlop={12}
                onPress={showServices}
              >
                <Text style={[styles.headerText, foreground]}>‹ Voltar</Text>
              </Pressable>
            )}
          </View>
          <Text style={[styles.title, foreground]} numberOfLines={1}>
            {state.status === 'ready' ? state.project.name : ''}
          </Text>
          <View style={[styles.side, styles.end]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              hitSlop={12}
              onPress={onClose}
            >
              <Text style={[styles.headerText, foreground]}>✕</Text>
            </Pressable>
          </View>
        </View>
        <View style={[styles.layer, layer]} />
      </View>
      <View style={[styles.body, { backgroundColor: colors.surface }]}>
        {content()}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    marginTop: 10,
    borderRadius: 2,
    opacity: 0.4,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  side: { flex: 1, alignItems: 'flex-start' },
  end: { alignItems: 'flex-end' },
  headerText: { fontSize: 16 },
  title: { maxWidth: '55%', fontSize: 16, fontWeight: '600' },
  layer: {
    height: 10,
    marginHorizontal: 28,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    opacity: 0.24,
  },
  body: {
    flex: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  loading: { flex: 1 },
});
