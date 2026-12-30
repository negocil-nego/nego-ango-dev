import { describe, expect, it } from "vitest";
import type { FormField } from "../src/api/types";
import { canMove, copyFields, tidyFields } from "../src/catalog/dependence";
import { renameOption, valueFromLabel } from "../src/catalog/options";

const field = (id: string, over: Partial<FormField> = {}): FormField => ({
  id,
  name: id,
  key: id,
  type: "text",
  required: true,
  ...over,
});
const option = (id: string) => ({ id, label: id, value: id });

const fields = [
  field("service", { type: "select", options: [option("fibra"), option("link")] }),
  field("operation", {
    type: "switch",
    dependenceFormId: "service",
    switch: [
      { optionId: "fibra", options: [option("10mb")] },
      { optionId: "link", options: [option("6mb")] },
    ],
  }),
  field("reference", { dependenceFormId: "operation" }),
];

describe("campos dependentes", () => {
  it("cria uma lista por cada opção nova e retira a das que desaparecem", () => {
    const changed = { ...fields[0]!, options: [option("link"), option("nova")] };
    expect(tidyFields([changed, ...fields.slice(1)])[1]!.switch).toEqual([
      { optionId: "link", options: [option("6mb")] },
      { optionId: "nova", options: [] },
    ]);
  });

  it("retira a dependência de um campo que foi removido", () => {
    expect(tidyFields([fields[0]!, fields[2]!])[1]!.dependenceFormId).toBeNull();
  });

  it("não deixa um campo passar para antes daquele de que depende", () => {
    expect(canMove(fields, 1, -1)).toBe(false);
    expect(canMove(fields, 0, 1)).toBe(false);
    expect(canMove([...fields, field("notes")], 3, -1)).toBe(true);
    expect(canMove(fields, 0, -1)).toBe(false);
    expect(canMove(fields, 2, 1)).toBe(false);
  });

  it("copia com identificadores novos e as mesmas ligações", () => {
    const [service, operation, reference] = copyFields(fields);
    expect(service!.id).not.toBe("service");
    expect(operation!.dependenceFormId).toBe(service!.id);
    expect(operation!.switch!.map(({ optionId }) => optionId)).toEqual(
      service!.options!.map(({ id }) => id),
    );
    expect(reference!.dependenceFormId).toBe(operation!.id);
  });
});

describe("opções", () => {
  it("o valor acompanha o nome até ser escrito à mão", () => {
    expect(valueFromLabel("ZAP Básico + 10Mb")).toBe("ZAP_BASICO_10MB");
    expect(renameOption({ label: "A", value: "A" }, "B b").value).toBe("B_B");
    expect(renameOption({ label: "A", value: "outro" }, "B b").value).toBe("outro");
  });
});
