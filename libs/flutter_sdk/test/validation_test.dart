import 'package:flutter_test/flutter_test.dart';
import 'package:nego_ango_flutter/nego_ango_flutter.dart';
import 'package:nego_ango_flutter/src/validation.dart';

import 'support/fixtures.dart';

void main() {
  test('valida números e valores', () {
    final amount = FormFieldInfo.fromJson(field('v', 'amount'));
    final optional = FormFieldInfo.fromJson(
      field('n', 'number', required: false),
    );
    expect(validateField(amount, '1 500,50'), isNull);
    expect(validateField(amount, '1.500,00'), isNotNull);
    expect(validateField(amount, '0'), isNotNull);
    expect(validateField(optional, ''), isNull);
    expect(validateField(optional, '-2'), isNull);
    expect(validateField(optional, 'x'), isNotNull);
  });
}
