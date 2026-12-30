import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { platformUrl } from "../src/index.js";
import { project } from "./fixtures.js";
import { click, fetchMock, headers, json, setup, show } from "./support.js";

setup();

/** O projecto de exemplo, com um logótipo guardado no backend. */
const withLogo = {
  ...project,
  groups: project.groups.map((group) => ({
    ...group,
    services: group.services.map((service) => ({ ...service, logo: "/logos/ande.png" })),
  })),
};
const urls = () => fetchMock.mock.calls.map(([url]) => url);

describe("backend do projecto", () => {
  it("sem baseUrl, pergunta à plataforma e usa o backend do projecto", async () => {
    fetchMock.mockResolvedValueOnce(json({ baseUrl: "https://outro.test/" }));
    fetchMock.mockResolvedValueOnce(json(withLogo));
    const { container } = show({ baseUrl: undefined });
    await screen.findByRole("button", { name: "Ande" });
    expect(urls()).toEqual([
      `${platformUrl}/api/public/projects/p1/backend`,
      "https://outro.test/api/public/projects/p1",
    ]);
    expect(headers(0)).toMatchObject({ "X-Api-Key": "chave", "X-Api-Password": "senha" });
    expect(container.querySelector('img[src^="https://outro.test/logos/"]')).not.toBeNull();
  });

  it("usa a plataforma quando o projecto não escolheu outro, e recupera de um erro", async () => {
    fetchMock.mockResolvedValueOnce(json(null, 500));
    show({ baseUrl: undefined });
    await screen.findByText(/indisponível/);
    fetchMock.mockResolvedValueOnce(json({ baseUrl: null }));
    fetchMock.mockResolvedValueOnce(json(project));
    click("Tentar novamente");
    await screen.findByRole("button", { name: "Ande" });
    expect(urls().pop()).toBe(`${platformUrl}/api/public/projects/p1`);
  });
});
