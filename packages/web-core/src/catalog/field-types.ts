import type { FieldType } from "../api/types";

export const typeLabels: Record<FieldType, string> = {
  text: "Texto",
  number: "Número",
  amount: "Valor em dinheiro",
  select: "Lista de opções",
  switch: "Lista que muda com outro campo",
};
