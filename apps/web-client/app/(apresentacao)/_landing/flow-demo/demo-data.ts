import { payments, publicServices, television } from "../catalog-data";
import type { DemoGroup } from "../catalog-data";

export const groups: DemoGroup[] = [
  payments,
  publicServices,
  // Dois serviços por grupo, para os três terem a mesma altura e as ligações acertarem.
  { ...television, services: television.services.filter(({ name }) => name !== "Cilcabo") },
];
