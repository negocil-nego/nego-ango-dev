import { fireEvent, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { project } from "./fixtures.js";
import { fetchMock, json, setup, show, type } from "./support.js";

setup();

it("em modo de teste, o formulário abre mas não se consegue enviar", async () => {
  const [group] = project.groups;
  const testing = { ...group!.services[0]!, testMode: true };
  fetchMock.mockResolvedValue(json({ ...project, groups: [{ ...group, services: [testing] }] }));
  show();
  fireEvent.click(await screen.findByRole("button", { name: "Ande" }));

  expect(screen.getByText(/modo de teste/)).toBeTruthy();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Enviar" }).disabled).toBe(true);

  type("Entidade", "1");
  type("Valor", "10");
  fireEvent.submit(document.querySelector("form")!);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
