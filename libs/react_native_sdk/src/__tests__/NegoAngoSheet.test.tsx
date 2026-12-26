import { afterEach, beforeEach, expect, it, jest } from '@jest/globals';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { NegoAngoSheet, createTheme, darkColors, lightColors } from '..';
import type { NegoAngoSheetProps } from '..';

const field = (key: string, type: string, extra = {}) => ({
  id: key,
  name: key,
  key,
  type,
  required: true,
  ...extra,
});

const project = {
  id: 'p1',
  name: 'Loja',
  groups: [
    {
      id: 'g1',
      name: 'Serviços públicos',
      services: [
        {
          id: 'ende',
          name: 'Ende',
          logo: '/logos/ende.png',
          forms: [
            {
              id: 'ref',
              name: 'Por referência',
              fields: [field('Referência', 'text'), field('Valor', 'amount')],
            },
            { id: 'rupe', name: 'Por RUPE', fields: [field('RUPE', 'text')] },
          ],
        },
      ],
    },
    { id: 'g2', name: 'Vazio', services: [] },
  ],
};

const reply = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

const fetchMock = jest.fn<typeof fetch>();
const originalFetch = globalThis.fetch;
beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});
afterEach(() => {
  globalThis.fetch = originalFetch;
});

const posts = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

function show(props: Partial<NegoAngoSheetProps> = {}) {
  return render(
    <NegoAngoSheet
      visible
      onClose={() => {}}
      projectId="p1"
      apiKey="chave"
      apiPassword="senha"
      baseUrl="https://api.test/"
      {...props}
    />
  );
}

it('mostra os serviços por grupo e envia o formulário', async () => {
  fetchMock.mockImplementation((_, init) =>
    init?.method === 'POST'
      ? reply({ submissionId: 's1' }, 201)
      : reply(project)
  );
  const onSubmitted = jest.fn();
  await show({ onSubmitted });

  await fireEvent.press(await screen.findByText('Ende'));
  expect(fetchMock.mock.calls[0]?.[0]).toBe(
    'https://api.test/api/public/projects/p1'
  );
  await fireEvent.changeText(screen.getByLabelText('Referência'), '999');
  await fireEvent.changeText(screen.getByLabelText('Valor'), '1500,50');
  await fireEvent.press(screen.getByText('Enviar'));

  await screen.findByText('Pedido enviado');
  expect(onSubmitted).toHaveBeenCalledWith({ submissionId: 's1' });
  expect(JSON.parse(String(posts()[0]?.[1]?.body))).toEqual({
    serviceId: 'ende',
    formId: 'ref',
    values: { Referência: '999', Valor: '1500.50' },
  });
});

it('esconde os grupos vazios, troca de formulário e valida', async () => {
  fetchMock.mockImplementation(() => reply(project));
  await show();
  await screen.findByText('Serviços públicos');
  expect(screen.queryByText('Vazio')).toBeNull();

  await fireEvent.press(screen.getByText('Ende'));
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
  await fireEvent.press(await screen.findByText('Ende'));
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

it('mostra o erro das credenciais e deixa tentar de novo', async () => {
  fetchMock.mockImplementationOnce(() => reply({}, 401));
  fetchMock.mockImplementation(() => reply(project));
  const onError = jest.fn();
  await show({ onError });
  await screen.findByText('As credenciais do projecto não são válidas.');
  expect(onError).toHaveBeenCalledWith(
    expect.objectContaining({ code: 'invalid_credentials' })
  );
  await fireEvent.press(screen.getByText('Tentar novamente'));
  await screen.findByText('Ende');
});

it('é claro por omissão e aceita outros temas', async () => {
  fetchMock.mockImplementation(() => reply(project));
  const titleStyle = async (props: Partial<NegoAngoSheetProps>) => {
    const view = await show(props);
    const title = await screen.findByText('O que pretende fazer?');
    const style = StyleSheet.flatten(title.props.style);
    await view.unmount();
    return style;
  };

  expect((await titleStyle({})).color).toBe(lightColors.onSurface);
  expect((await titleStyle({ themeMode: 'dark' })).color).toBe(
    darkColors.onSurface
  );
  const theme = createTheme({
    colors: { onSurface: '#123456' },
    components: { title: { fontSize: 30 } },
  });
  expect(await titleStyle({ theme })).toMatchObject({
    color: '#123456',
    fontSize: 30,
  });
});
