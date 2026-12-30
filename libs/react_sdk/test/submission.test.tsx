import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { click, fetchMock, headers, json, openAnde, setup, type } from "./support.js";

setup();

describe("enviar o formulário", () => {
  it("preenche, envia e confirma o formulário", async () => {
    const onSubmitted = vi.fn();
    await openAnde({ onSubmitted, metadata: { pedido: "42" } });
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
    await openAnde();
    type("Valor", "abc");
    click("Enviar");
    expect(screen.getByText("Preencha este campo.")).toBeTruthy();
    expect(screen.getByText(/Indique um valor válido/)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("repete um envio falhado com a mesma chave, e usa outra se os dados mudarem", async () => {
    await openAnde();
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
    await openAnde();
    type("Entidade", "1");
    type("Valor", "10");
    fetchMock.mockResolvedValueOnce(
      json({ fieldErrors: { entity: "Entidade desconhecida." } }, 422),
    );
    click("Enviar");
    await screen.findByText("Entidade desconhecida.");
  });

  it("não envia duas vezes com um duplo clique", async () => {
    await openAnde();
    type("Entidade", "1");
    type("Valor", "10");
    fetchMock.mockResolvedValue(json({ submissionId: "s1" }));
    const form = document.querySelector("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    await screen.findByText("Pedido enviado.");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
