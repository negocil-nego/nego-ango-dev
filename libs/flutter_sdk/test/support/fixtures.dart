/// Um projecto de exemplo, na forma que o backend devolve.
library;

Map<String, Object?> field(String key, String type, {bool required = true}) => {
  'id': key,
  'name': key,
  'key': key,
  'type': type,
  'required': required,
};

final project = {
  'id': 'p1',
  'name': 'Loja',
  'groups': [
    {
      'id': 'g1',
      'name': 'Serviços públicos',
      'services': [
        {
          'id': 'ande',
          'name': 'Ande',
          'testMode': false,
          'forms': [
            {
              'id': 'ref',
              'name': 'Por referência',
              'fields': [field('Referência', 'text'), field('Valor', 'amount')],
            },
            {
              'id': 'rupe',
              'name': 'Por RUPE',
              'fields': [field('RUPE', 'text')],
            },
          ],
        },
      ],
    },
    {'id': 'g2', 'name': 'Vazio', 'services': <Object>[]},
  ],
};
