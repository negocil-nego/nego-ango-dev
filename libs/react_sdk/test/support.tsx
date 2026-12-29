import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { NegoAngoFlow } from "../src/index.js";
import type { NegoAngoFlowProps } from "../src/index.js";
import { project } from "./fixtures.js";

export const base = {
  projectId: "p1",
  apiKey: "chave",
  apiPassword: "senha",
  baseUrl: "https://api.test/",
};
export const fetchMock = vi.fn<typeof fetch>();
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/** Troca o fetch por uma imitação antes de cada teste e limpa a página depois. */
export function setup() {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(cleanup);
}

export const show = (props: Partial<NegoAngoFlowProps> = {}): RenderResult =>
  render(<NegoAngoFlow {...base} {...props} />);
export const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
export const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
export const headers = (call: number) =>
  fetchMock.mock.calls[call]![1]!.headers as Record<string, string>;

export async function openAnde(props: Partial<NegoAngoFlowProps> = {}) {
  fetchMock.mockResolvedValueOnce(json(project));
  show(props);
  fireEvent.click(await screen.findByRole("button", { name: "Ande" }));
}
