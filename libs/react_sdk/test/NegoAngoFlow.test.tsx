import { StrictMode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NegoAngoFlow, createTheme } from "../src/index.js";
import type { FormField, NegoAngoFlowProps, Project } from "../src/index.js";
import { normalizeValue, validateField } from "../src/validation.js";

const project: Project = {
  id: "p1",
  name: "Loja",
  groups: [
    {
      id: "g1",
      name: "Serviços públicos",
      services: [
        {
          id: "ande",
          name: "Ande",
          forms: [
            {
              id: "ref",
              name: "Pagamento por referência",
              fields: [
                { id: "1", name: "Entidade", key: "entity", type: "text", required: true },
                { id: "2", name: "Valor", key: "amount", type: "amount", required: true },
              ],
            },
          ],
        },
        {
          id: "epril",
          name: "Epril",
          forms: [
            { id: "a", name: "Por referência", fields: [] },
            { id: "b", name: "Por RUPE", fields: [] },
          ],
        },
      ],
    },
    { id: "g2", name: "Grupo vazio", services: [] },
  ],
};

const base = { projectId: "p1", apiKey: "chave", apiPassword: "senha", baseUrl: "https://api.test/" };
const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(cleanup);

const show = (props: Partial<NegoAngoFlowProps> = {}) =>
  render(<NegoAngoFlow {...base} {...props} />);
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const headers = (call: number) => fetchMock.mock.calls[call]![1]!.headers as Record<string, string>;

async function openEnde(props: Partial<NegoAngoFlowProps> = {}) {
  fetchMock.mockResolvedValueOnce(json(project));
  show(props);
  fireEvent.click(await screen.findByRole("button", { name: "Ande" }));
}

describe("NegoAngoFlow", () => {
  it("pede os serviços do projecto com a chave e a senha nos cabeçalhos", async () => {
    fetchMock.mockResolvedValueOnce(json(project));
    const onLoaded = vi.fn();
    show({ onLoaded });
    await screen.findByText("Serviços públicos");
    expect(fetchMock.mock.calls[0]![0]).toBe("https://api.test/api/public/projects/p1");
    expect(headers(0)).toMatchObject({ "X-Api-Key": "chave", "X-Api-Password": "senha" });
    expect(screen.queryByText("Grupo vazio")).toBeNull();
    expect(onLoaded).toHaveBeenCalledOnce();
  });

  it("é claro por omissão e aceita outros temas", async () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const titleOf = async (props: Partial<NegoAngoFlowProps>) => {
      cleanup();
      fetchMock.mockResolvedValueOnce(json(project));
      const { container } = show(props);
      const title = await screen.findByText("O que pretende fazer?");
      return { panel: container.firstChild as HTMLElement, title };
    };
    expect((await titleOf({})).panel.style.background).toBe("rgb(255, 255, 255)");
    expect((await titleOf({ themeMode: "dark" })).panel.style.background).toBe("rgb(14, 15, 18)");
    expect((await titleOf({ themeMode: "system" })).panel.style.background).toBe("rgb(14, 15, 18)");

    const theme = createTheme({ components: { title: { fontSize: 30 } } });
    expect((await titleOf({ theme })).title.style.fontSize).toBe("30px");
  });

  it("preenche, envia e confirma o formulário", async () => {
    const onSubmitted = vi.fn();
    await openEnde({ onSubmitted, metadata: { pedido: "42" } });
    fetchMock.mockResolvedValueOnce(json({ submissionId: "s1" }, 201));
    type("Entidade", " 00123 ");
    type("Valor", "1500,50");
    click("Enviar");
    await screen.findByText("Pedido enviado.");
    expect(fetchMock.mock.calls[1]![0]).toBe("https://api.test/api/public/projects/p1/submissions");
    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string)).toEqual({
      serviceId: "ande",
      formId: "ref",
      values: { entity: "00123", amount: "1500.50" },
      metadata: { pedido: "42" },
    });
    expect(onSubmitted).toHaveBeenCalledWith({ submissionId: "s1" });
  });

  it("não envia com campos inválidos", async () => {
    await openEnde();
    type("Valor", "abc");
    click("Enviar");
    expect(screen.getByText("Preencha este campo.")).toBeTruthy();
    expect(screen.getByText(/Indique um valor válido/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("repete um envio falhado com a mesma chave, e usa outra se os dados mudarem", async () => {
    await openEnde();
    type("Entidade", "1");
    type("Valor", "10");
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    click("Enviar");
    await screen.findByText(/Não foi possível contactar/);
    fetchMock.mockResolvedValueOnce(json(null, 500));
    click("Enviar");
    await screen.findByText(/está indisponível/);
    type("Valor", "20");
    fetchMock.mockResolvedValueOnce(json({ submissionId: "s1" }));
    click("Enviar");
    await screen.findByText("Pedido enviado.");
    expect(headers(1)["Idempotency-Key"]).toBe(headers(2)["Idempotency-Key"]);
    expect(headers(3)["Idempotency-Key"]).not.toBe(headers(2)["Idempotency-Key"]);
  });

  it("mostra os erros de campo devolvidos pelo backend", async () => {
    await openEnde();
    type("Entidade", "1");
    type("Valor", "10");
    fetchMock.mockResolvedValueOnce(json({ fieldErrors: { entity: "Entidade desconhecida." } }, 422));
    click("Enviar");
    await screen.findByText("Entidade desconhecida.");
  });

  it("não envia duas vezes com um duplo clique", async () => {
    await openEnde();
    type("Entidade", "1");
    type("Valor", "10");
    fetchMock.mockResolvedValue(json({ submissionId: "s1" }));
    const form = document.querySelector("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    await screen.findByText("Pedido enviado.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("deixa escolher quando o serviço tem vários formulários", async () => {
    fetchMock.mockResolvedValueOnce(json(project));
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Epril" }));
    click("Por RUPE");
    expect(screen.getByRole("heading", { name: "Epril" })).toBeTruthy();
    expect(screen.getByText("Por RUPE")).toBeTruthy();
    click("Voltar");
    expect(screen.getByRole("button", { name: "Por referência" })).toBeTruthy();
    click("Voltar");
    expect(screen.getByRole("button", { name: "Ande" })).toBeTruthy();
  });

  it("avisa das credenciais inválidas e permite tentar de novo", async () => {
    const onError = vi.fn();
    fetchMock.mockResolvedValueOnce(json(null, 401));
    show({ onError });
    await screen.findByText(/credenciais/);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: "invalid_credentials" }));
    fetchMock.mockResolvedValueOnce(json(project));
    click("Tentar novamente");
    await screen.findByRole("button", { name: "Ande" });
  });

  it("volta a carregar quando o projecto muda, mas não quando muda um callback", async () => {
    fetchMock.mockImplementation(async () => json(project));
    const { rerender } = show();
    await screen.findByRole("button", { name: "Ande" });
    rerender(<NegoAngoFlow {...base} onError={() => {}} />);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    rerender(<NegoAngoFlow {...base} projectId="p2" />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("funciona em SSR e em StrictMode", async () => {
    fetchMock.mockImplementation(async () => json(project));
    expect(renderToString(<NegoAngoFlow {...base} />)).toContain("A carregar");
    render(
      <StrictMode>
        <NegoAngoFlow {...base} />
      </StrictMode>,
    );
    expect(await screen.findAllByRole("button", { name: "Ande" })).toHaveLength(1);
  });
});

describe("validação", () => {
  const field = (over: Partial<FormField>): FormField => ({
    id: "1", name: "Campo", key: "k", type: "text", required: true, ...over,
  });

  it.each([
    ["amount", "1500,00", true],
    ["amount", "0", false],
    ["amount", "1.500,00", false],
    ["amount", "10,123", false],
    ["number", "-3,5", true],
    ["number", "3a", false],
  ] as const)("%s %s", (type, value, valid) => {
    expect(validateField(field({ type }), value) === null).toBe(valid);
  });

  it("aceita vazio só em campos opcionais e valida a lista", () => {
    expect(validateField(field({ required: false }), "")).toBeNull();
    expect(validateField(field({}), "  ")).not.toBeNull();
    const list = field({ type: "select", options: [{ label: "A", value: "a" }] });
    expect(validateField(list, "a")).toBeNull();
    expect(validateField(list, "b")).not.toBeNull();
    expect(normalizeValue(field({}), " 00,1 ")).toBe("00,1");
  });
});
