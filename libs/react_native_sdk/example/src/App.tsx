import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { NegoAngoSheet } from '@nego-ango/react-native';
import { credentials } from './credentials';

export default function App() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>A minha aplicação</Text>
      <Button title="Pagar um serviço" onPress={() => setVisible(true)} />
      <Text>{message}</Text>
      <NegoAngoSheet
        {...credentials}
        visible={visible}
        onClose={() => setVisible(false)}
        metadata={{ origem: 'exemplo-react-native' }}
        onSubmitted={({ submissionId }) =>
          setMessage(`Submissão ${submissionId}`)
        }
        onError={({ code }) => setMessage(`Erro: ${code}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  title: { fontSize: 20, fontWeight: '600' },
});
