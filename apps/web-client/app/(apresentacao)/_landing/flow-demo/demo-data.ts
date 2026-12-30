import { payments, publicServices, television } from "../catalog-data";
import type { DemoGroup } from "../catalog-data";

/** Dois serviços por grupo, para os três terem a mesma altura e as ligações acertarem. */
export const groups: DemoGroup[] = [payments, publicServices, television].map((group) => ({
  ...group,
  services: group.services.slice(0, 2),
}));
