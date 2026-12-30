import { useRef } from 'react';
import { Modal, useWindowDimensions } from 'react-native';
import type { NegoAngoError } from './client';
import { Backdrop } from './components/Backdrop';
import { SheetPanel } from './components/SheetPanel';
import { Flow } from './Flow';
import { useSheetAnimation } from './hooks/useSheetAnimation';
import { ThemeContext, useSelectedTheme } from './theme';
import type { ThemeProps } from './theme';
import type { Project, Submission } from './types';

export interface NegoAngoSheetProps extends ThemeProps {
  /** Abre e fecha o bottom sheet. */
  visible: boolean;
  /** Chamado quando a pessoa fecha. Ponha aqui `visible` a false. */
  onClose: () => void;
  projectId: string;
  apiKey: string;
  /** Senha gerada com a chave do projecto. Nunca a senha da sua conta. */
  apiPassword: string;
  /** Endereço do backend. Por omissão, o que o projecto escolheu no editor. */
  baseUrl?: string;
  /** Dados seus, devolvidos no webhook junto com a submissão. */
  metadata?: Record<string, string>;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Mostra os serviços do projecto num bottom sheet. */
export function NegoAngoSheet({
  visible,
  onClose,
  theme,
  darkTheme,
  themeMode,
  ...flow
}: NegoAngoSheetProps) {
  const window = useWindowDimensions();
  const height = window.height * 0.92;
  const { mounted, offset, dragHandlers } = useSheetAnimation({
    visible,
    height,
    onClose,
  });
  const goBack = useRef<(() => boolean) | null>(null);
  const selected = useSelectedTheme({ theme, darkTheme, themeMode });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      // O botão "voltar" do Android regressa aos serviços antes de fechar.
      onRequestClose={() => {
        if (!goBack.current?.()) onClose();
      }}
    >
      <Backdrop offset={offset} onClose={onClose} />
      <ThemeContext value={selected}>
        <SheetPanel
          offset={offset}
          height={height}
          marginTop={window.height - height}
        >
          <Flow
            {...flow}
            goBack={goBack}
            onClose={onClose}
            dragHandlers={dragHandlers}
          />
        </SheetPanel>
      </ThemeContext>
    </Modal>
  );
}
