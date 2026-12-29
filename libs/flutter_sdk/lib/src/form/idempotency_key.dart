import 'dart:math';

/// Identifica um envio, para o backend não registar o mesmo pedido duas vezes.
String newIdempotencyKey() {
  final random = Random.secure();
  return [
    for (var i = 0; i < 16; i++)
      random.nextInt(256).toRadixString(16).padLeft(2, '0'),
  ].join();
}
