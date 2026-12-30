import { describe, expect, it } from "vitest";
import type { FormField } from "../src/index.js";
import { normalizeValue, validateField } from "../src/validation.js";

describe("validação", () => {
  const field = (over: Partial<FormField>): FormField => ({
    id: "1",
    name: "Campo",
    key: "k",
    type: "text",
    required: true,
    ...over,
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
