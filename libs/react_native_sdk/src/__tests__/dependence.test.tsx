import { expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { dependentProject } from '../__fixtures__/dependentProject';
import { fetchMock, posts, reply, setup, show } from '../__fixtures__/support';

setup();

const press = (text: string) => fireEvent.press(screen.getByText(text));
const reference = () => screen.getByLabelText('Referência');

async function open() {
  fetchMock.mockImplementation((_, init) =>
    init?.method === 'POST'
      ? reply({ submissionId: 's1' }, 201)
      : reply(dependentProject)
  );
  await show();
  await fireEvent.press(await screen.findByText('Angoplay'));
}

it('só deixa preencher um campo depois daquele de que depende', async () => {
  await open();
  expect(screen.getByText('Preencha primeiro “Serviços”')).toBeTruthy();
  expect(reference().props.editable).toBe(false);
  await press('Enviar');
  expect(screen.getAllByText('Preencha este campo.')).toHaveLength(1);

  await press('FIBRA');
  expect(screen.queryByText('Preencha primeiro “Serviços”')).toBeNull();
  expect(reference().props.editable).toBe(false);
  await press('10MB');
  expect(reference().props.editable).toBe(true);
});

it('muda as opções do switch e envia a escolha certa', async () => {
  await open();
  await press('FIBRA');
  await press('10MB');
  await press('LINK');
  expect(screen.queryByText('10MB')).toBeNull();
  expect(reference().props.editable).toBe(false);

  await press('6MB');
  await fireEvent.changeText(reference(), '123');
  await press('Enviar');
  await screen.findByText('Pedido enviado');
  expect(JSON.parse(String(posts()[0]?.[1]?.body)).values).toEqual({
    service: 'LINK',
    operation: '6MB',
    reference: '123',
  });
});
