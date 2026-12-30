import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RadioCard } from '../components/RadioCard';
import { ScreenTitle } from '../components/ScreenTitle';
import { ServiceLogo } from '../components/ServiceLogo';
import { screenPadding } from '../components/screenPadding';
import type { Service } from '../types';
import { FormView } from './FormView';
import type { FormViewProps } from './FormView';

interface FormScreenProps extends Pick<
  FormViewProps,
  'onSubmit' | 'onDone' | 'onError'
> {
  service: Service;
  baseUrl: string;
}

/** Segunda tela: o formulário do serviço. Se houver vários, escolhe-se no topo. */
export function FormScreen({ service, baseUrl, ...rest }: FormScreenProps) {
  const [form, setForm] = useState(service.forms[0]);
  const [sending, setSending] = useState(false);
  const several = service.forms.length > 1;

  let subtitle = 'Este serviço ainda não tem formulários.';
  if (several) subtitle = 'Escolha o tipo de pedido e preencha os dados.';
  else if (form) subtitle = form.name;

  return (
    <ScrollView
      contentContainerStyle={screenPadding}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <View style={styles.heading}>
        {service.logo && <ServiceLogo logo={service.logo} baseUrl={baseUrl} />}
        <ScreenTitle title={service.name} subtitle={subtitle} />
      </View>
      {several && (
        <View accessibilityRole="radiogroup" style={styles.choices}>
          {service.forms.map((item) => (
            <RadioCard
              key={item.id}
              label={item.name}
              selected={item.id === form?.id}
              disabled={sending}
              onPress={() => setForm(item)}
            />
          ))}
        </View>
      )}
      {form && (
        <FormView
          key={form.id}
          form={form}
          testMode={service.testMode !== false}
          sending={sending}
          onSendingChange={setSending}
          {...rest}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  choices: { gap: 10, marginTop: 24 },
});
