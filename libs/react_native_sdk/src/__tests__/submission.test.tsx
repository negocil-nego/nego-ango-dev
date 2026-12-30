import { expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { project } from '../__fixtures__/project';
import { fetchMock, posts, reply, setup, show } from '../__fixtures__/support';

setup();

it('mostra os serviços por grupo e envia o formulário', async () => {
  fetchMock.mockImplementation((_, init) =>
    init?.method === 'POST'
      ? reply({ submissionId: 's1' }, 201)
      : reply(project)
  );
  const onSubmitted = jest.fn();
  await show({ onSubmitted });

  await fireEvent.press(await screen.findByText('Ande'));
  expect(fetchMock.mock.calls[0]?.[0]).toBe(
    'https://api.test/api/public/projects/p1'
  );
  await fireEvent.changeText(screen.getByLabelText('Referência'), '999');
  await fireEvent.changeText(screen.getByLabelText('Valor'), '1500,50');
  await fireEvent.press(screen.getByText('Enviar'));

  await screen.findByText('Pedido enviado');
  expect(onSubmitted).toHaveBeenCalledWith({ submissionId: 's1' });
  expect(JSON.parse(String(posts()[0]?.[1]?.body))).toEqual({
    serviceId: 'ande',
    formId: 'ref',
    values: { Referência: '999', Valor: '1500.50' },
  });
});

it('esconde os grupos vazios, troca de formulário e valida', async () => {
  fetchMock.mockImplementation(() => reply(project));
  await show();
  await screen.findByText('Serviços públicos');
  expect(screen.queryByText('Vazio')).toBeNull();

  await fireEvent.press(screen.getByText('Ande'));
  await fireEvent.press(screen.getByText('Por RUPE'));
  expect(screen.queryByLabelText('Valor')).toBeNull();
  await fireEvent.press(screen.getByText('Enviar'));
  expect(screen.getByText('Preencha este campo.')).toBeTruthy();
  expect(posts()).toHaveLength(0);

  await fireEvent.press(screen.getByText('‹ Voltar'));
  expect(screen.getByText('O que pretende fazer?')).toBeTruthy();
});

it('repetir um envio falhado usa a mesma chave', async () => {
  fetchMock.mockImplementation((_, init) =>
    init?.method === 'POST' ? reply({}, 503) : reply(project)
  );
  await show();
  await fireEvent.press(await screen.findByText('Ande'));
  await fireEvent.press(screen.getByText('Por RUPE'));
  await fireEvent.changeText(screen.getByLabelText('RUPE'), '1');
  for (let i = 1; i <= 2; i++) {
    await fireEvent.press(screen.getByText('Enviar'));
    await waitFor(() => expect(posts()).toHaveLength(i));
    await screen.findByText('O serviço está indisponível. Tente novamente.');
  }
  const keys = posts().map(([, init]) =>
    new Headers(init?.headers).get('Idempotency-Key')
  );
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).toBe(keys[0]);
});
