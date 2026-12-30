import { expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { project } from '../__fixtures__/project';
import { fetchMock, reply, setup, show } from '../__fixtures__/support';

setup();

it('mostra o nome do serviço centrado e numa só linha', async () => {
  fetchMock.mockImplementation(() => reply(project));
  await show();
  const name = await screen.findByText('Ande');
  expect(name.props.numberOfLines).toBe(1);
  expect(StyleSheet.flatten(name.props.style).textAlign).toBe('center');
  const card = StyleSheet.flatten(
    screen.getByRole('button', { name: 'Ande' }).props.style
  );
  expect(card.flexDirection).toBe('column');
});

it('pesquisa os serviços pelo nome ou pelo grupo, sem acentos', async () => {
  fetchMock.mockImplementation(() => reply(project));
  await show();
  const input = await screen.findByLabelText('Pesquisar serviços');

  await fireEvent.changeText(input, 'SERVICOS PUB');
  expect(screen.getByText('Ande')).toBeTruthy();
  await fireEvent.changeText(input, 'zap');
  expect(screen.queryByText('Ande')).toBeNull();
  expect(screen.getByText('Nenhum serviço encontrado.')).toBeTruthy();
  await fireEvent.changeText(input, 'and');
  expect(screen.getByText('Ande')).toBeTruthy();
});
