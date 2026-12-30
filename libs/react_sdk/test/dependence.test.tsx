import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { dependentProject } from "./dependent-fields.js";
import { click, fetchMock, json, setup, show, type } from "./support.js";

setup();

const control = (label: string) => screen.getByLabelText<HTMLSelectElement>(label);
const optionsOf = (label: string) => Array.from(control(label).options, ({ text }) => text);

async function open() {
  fetchMock.mockResolvedValueOnce(json(dependentProject));
  show();
  fireEvent.click(await screen.findByRole("button", { name: "Angoplay" }));
}

describe("campos dependentes", () => {
  it("só deixa preencher um campo depois daquele de que depende", async () => {
    await open();
    expect(control("Operação").disabled).toBe(true);
    expect(optionsOf("Operação")).toEqual(["Preencha primeiro “Serviços”"]);
    expect(control("Referência").disabled).toBe(true);

    type("Serviços", "FIBRA");
    expect(control("Operação").disabled).toBe(false);
    expect(control("Referência").disabled).toBe(true);
    type("Operação", "10MB");
    expect(control("Referência").disabled).toBe(false);
  });

  it("muda as opções do switch e limpa a escolha que deixou de existir", async () => {
    await open();
    type("Serviços", "FIBRA");
    expect(optionsOf("Operação")).toEqual(["Escolha uma opção", "10MB", "EXTRA"]);
    type("Operação", "10MB");
    type("Serviços", "LINK");
    expect(optionsOf("Operação")).toEqual(["Escolha uma opção", "6MB", "EXTRA"]);
    expect(control("Operação").value).toBe("");
    expect(control("Referência").disabled).toBe(true);

    type("Operação", "EXTRA");
    type("Serviços", "FIBRA");
    expect(control("Operação").value).toBe("EXTRA");
  });

  it("assinala só o que já se pode preencher e envia os valores escolhidos", async () => {
    await open();
    click("Enviar");
    expect(screen.getAllByText("Preencha este campo.")).toHaveLength(1);
    type("Serviços", "LINK");
    type("Operação", "6MB");
    type("Referência", "123");
    fetchMock.mockResolvedValueOnce(json({ submissionId: "s1" }, 201));
    click("Enviar");
    await screen.findByText("Pedido enviado.");
    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string).values).toEqual({
      service: "LINK",
      operation: "6MB",
      reference: "123",
    });
  });
});
