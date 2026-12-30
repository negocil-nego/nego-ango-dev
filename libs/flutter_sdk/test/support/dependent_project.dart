import 'fixtures.dart';

Map<String, Object?> _option(String value) => {
  'id': 'id-$value',
  'label': value,
  'value': value,
};

/// Um serviço em que "Operação" muda com "Serviços", e "Referência" só se preenche depois.
final dependentProject = {
  'id': 'p1',
  'name': 'Loja',
  'groups': [
    {
      'id': 'g1',
      'name': 'TV e Streaming',
      'services': [
        {
          'id': 'tv',
          'name': 'Angoplay',
          'testMode': false,
          'forms': [
            {
              'id': 'f',
              'name': 'Pacotes',
              'fields': [
                {
                  ...field('Serviços', 'select'),
                  'options': [_option('FIBRA'), _option('LINK')],
                },
                {
                  ...field('Operação', 'switch'),
                  'dependenceFormId': 'Serviços',
                  'switch': [
                    {
                      'optionId': 'id-FIBRA',
                      'options': [_option('10MB')],
                    },
                    {
                      'optionId': 'id-LINK',
                      'options': [_option('6MB')],
                    },
                  ],
                },
                {
                  ...field('Referência', 'text'),
                  'dependenceFormId': 'Operação',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
