import { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NegoAngoFlow } from "../src/index.js";
import { project } from "./fixtures.js";
import { base, click, fetchMock, headers, json, setup, show } from "./support.js";

setup();

describe("carregar o projecto", () => {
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
    expect(renderToString(<NegoAngoFlow {...base} />)).toContain("Ovikele");
    expect(renderToString(<NegoAngoFlow {...base} />)).toContain("A carregar");
    render(
      <StrictMode>
        <NegoAngoFlow {...base} />
      </StrictMode>,
    );
    expect(await screen.findAllByRole("button", { name: "Ande" })).toHaveLength(1);
  });
});
