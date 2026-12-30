import { cleanup, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTheme } from "../src/index.js";
import type { NegoAngoFlowProps } from "../src/index.js";
import { project } from "./fixtures.js";
import { click, fetchMock, json, setup, show, type } from "./support.js";

setup();

describe("telas", () => {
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
      const title = await screen.findByText("Serviços");
      return { panel: container.firstChild as HTMLElement, title };
    };
    expect((await titleOf({})).panel.style.background).toBe("rgb(255, 255, 255)");
    expect((await titleOf({ themeMode: "dark" })).panel.style.background).toBe("rgb(14, 15, 18)");
    expect((await titleOf({ themeMode: "system" })).panel.style.background).toBe("rgb(14, 15, 18)");

    const theme = createTheme({ components: { title: { fontSize: 30 } } });
    expect((await titleOf({ theme })).title.style.fontSize).toBe("30px");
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

  it("pesquisa os serviços pelo nome ou pelo grupo, sem acentos", async () => {
    fetchMock.mockResolvedValueOnce(json(project));
    show();
    const names = () => screen.queryAllByRole("button").map((button) => button.textContent);
    await screen.findByText("Ande");

    type("Pesquisar serviços", "SERVICOS PUB");
    expect(names()).toEqual(["Ande", "Epril"]);
    type("Pesquisar serviços", "and");
    expect(names()).toEqual(["Ande"]);
    type("Pesquisar serviços", "zap");
    expect(names()).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe("Nenhum serviço encontrado.");
  });
});
