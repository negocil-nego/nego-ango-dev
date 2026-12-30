const field = (key: string, type: string, extra = {}) => ({
  id: key,
  name: key,
  key,
  type,
  required: true,
  ...extra,
});

/** Projecto de exemplo, com um serviço de dois formulários e um grupo vazio. */
export const project = {
  id: 'p1',
  name: 'Loja',
  groups: [
    {
      id: 'g1',
      name: 'Serviços públicos',
      services: [
        {
          id: 'ande',
          name: 'Ande',
          logo: '/logos/ande.png',
          testMode: false,
          forms: [
            {
              id: 'ref',
              name: 'Por referência',
              fields: [field('Referência', 'text'), field('Valor', 'amount')],
            },
            { id: 'rupe', name: 'Por RUPE', fields: [field('RUPE', 'text')] },
          ],
        },
      ],
    },
    { id: 'g2', name: 'Vazio', services: [] },
  ],
};
