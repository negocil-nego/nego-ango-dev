import { expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { createTheme, darkColors, lightColors } from '..';
import type { NegoAngoSheetProps } from '..';
import { project } from '../__fixtures__/project';
import { fetchMock, reply, setup, show } from '../__fixtures__/support';

setup();

it('mostra o erro das credenciais e deixa tentar de novo', async () => {
  fetchMock.mockImplementationOnce(() => reply({}, 401));
  fetchMock.mockImplementation(() => reply(project));
  const onError = jest.fn();
  await show({ onError });
  expect(screen.getByText('Ovikele')).toBeTruthy();
  await screen.findByText('As credenciais do projecto não são válidas.');
  expect(onError).toHaveBeenCalledWith(
    expect.objectContaining({ code: 'invalid_credentials' })
  );
  await fireEvent.press(screen.getByText('Tentar novamente'));
  await screen.findByText('Ande');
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
