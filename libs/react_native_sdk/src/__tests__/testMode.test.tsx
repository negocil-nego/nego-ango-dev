import { expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { project } from '../__fixtures__/project';
import { fetchMock, posts, reply, setup, show } from '../__fixtures__/support';

setup();

it('em modo de teste, o formulário abre mas não se consegue enviar', async () => {
  const group = project.groups[0]!;
  const services = [{ ...group.services[0]!, testMode: true }];
  fetchMock.mockImplementation(() =>
    reply({ ...project, groups: [{ ...group, services }] })
  );
  await show();
  await fireEvent.press(await screen.findByText('Ande'));

  expect(screen.getByText(/modo de teste/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled();

  await fireEvent.changeText(screen.getByLabelText('Referência'), '999');
  await fireEvent.changeText(screen.getByLabelText('Valor'), '10');
  await fireEvent.press(screen.getByText('Enviar'));
  expect(posts()).toHaveLength(0);
});
