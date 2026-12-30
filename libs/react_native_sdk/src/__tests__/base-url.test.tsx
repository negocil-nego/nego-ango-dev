import { expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { platformUrl } from '../client';
import { project } from '../__fixtures__/project';
import { fetchMock, reply, setup, show } from '../__fixtures__/support';

setup();

it('sem baseUrl, pergunta à plataforma e usa o backend do projecto', async () => {
  fetchMock.mockImplementationOnce(() =>
    reply({ baseUrl: 'https://outro.test/' })
  );
  fetchMock.mockImplementationOnce(() => reply(project));
  await show({ baseUrl: undefined });
  await screen.findByText('Ande');
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    `${platformUrl}/api/public/projects/p1/backend`,
    'https://outro.test/api/public/projects/p1',
  ]);
  expect(JSON.stringify(screen.toJSON())).toContain(
    'https://outro.test/logos/ande.png'
  );
});
