import type { Project } from '..';

const option = (value: string) => ({ id: `id-${value}`, label: value, value });

/** Um serviço em que "Operação" muda com "Serviços", e "Referência" só se preenche depois. */
export const dependentProject: Project = {
  id: 'p1',
  name: 'Loja',
  groups: [
    {
      id: 'g1',
      name: 'TV e Streaming',
      services: [
        {
          id: 'tv',
          name: 'Angoplay',
          testMode: false,
          forms: [
            {
              id: 'f',
              name: 'Angoplay',
              fields: [
                {
                  id: '1',
                  name: 'Serviços',
                  key: 'service',
                  type: 'select',
                  required: true,
                  options: [option('FIBRA'), option('LINK')],
                },
                {
                  id: '2',
                  name: 'Operação',
                  key: 'operation',
                  type: 'switch',
                  required: true,
                  dependenceFormId: '1',
                  switch: [
                    {
                      optionId: 'id-FIBRA',
                      options: [option('10MB'), option('EXTRA')],
                    },
                    {
                      optionId: 'id-LINK',
                      options: [option('6MB'), option('EXTRA')],
                    },
                  ],
                },
                {
                  id: '3',
                  name: 'Referência',
                  key: 'reference',
                  type: 'text',
                  required: true,
                  dependenceFormId: '2',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
