import type { Project } from "../src/index.js";

/** Projecto de exemplo, com um serviço simples, um com vários formulários e um grupo vazio. */
export const project: Project = {
  id: "p1",
  name: "Loja",
  groups: [
    {
      id: "g1",
      name: "Serviços públicos",
      services: [
        {
          id: "ande",
          name: "Ande",
          testMode: false,
          forms: [
            {
              id: "ref",
              name: "Pagamento por referência",
              fields: [
                { id: "1", name: "Entidade", key: "entity", type: "text", required: true },
                { id: "2", name: "Valor", key: "amount", type: "amount", required: true },
              ],
            },
          ],
        },
        {
          id: "epril",
          name: "Epril",
          testMode: false,
          forms: [
            { id: "a", name: "Por referência", fields: [] },
            { id: "b", name: "Por RUPE", fields: [] },
          ],
        },
      ],
    },
    { id: "g2", name: "Grupo vazio", services: [] },
  ],
};
