import { afterEach, beforeEach, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { NegoAngoSheet } from '..';
import type { NegoAngoSheetProps } from '..';

export const reply = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

export const fetchMock = jest.fn<typeof fetch>();
const originalFetch = globalThis.fetch;
/** Troca o fetch por uma imitação em cada teste. */
export function setup() {
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });
}

export const posts = () =>
  fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');

export function show(props: Partial<NegoAngoSheetProps> = {}) {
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
