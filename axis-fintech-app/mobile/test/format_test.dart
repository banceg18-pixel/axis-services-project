import 'package:comparateur/format.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

String typed(TextInputFormatter f, String text) => f
    .formatEditUpdate(
      TextEditingValue.empty,
      TextEditingValue(
        text: text,
        selection: TextSelection.collapsed(offset: text.length),
      ),
    )
    .text;

void main() {
  test('montant groupé par milliers', () {
    expect(typed(const AmountInput(), '50000'), '50 000');
    expect(typed(const AmountInput(), '1250000'), '1 250 000');
    expect(typed(const AmountInput(), '007'), '7');
    expect(typed(const AmountInput(), '12a3'), '123');
  });

  test('décimales limitées à celles de la devise', () {
    expect(typed(const AmountInput(decimals: 2), '1250.509'), '1 250,50');
    expect(typed(const AmountInput(), '1250,5'), '1 250');
    expect(
      parseAmount(typed(const AmountInput(decimals: 2), '1250,5')),
      1250.5,
    );
  });

  test('téléphone groupé par deux chiffres', () {
    expect(typed(const PhoneInput(), '97123456'), '97 12 34 56');
    expect(typed(const PhoneInput(), '06 1234-5678'), '06 12 34 56 78');
  });

  test('le curseur reste après le même chiffre', () {
    // Saisie d'un « 5 » entre « 1 » et « 000 » : « 1|000 » → « 15|000 » → « 15 |000 ».
    final v = const AmountInput().formatEditUpdate(
      TextEditingValue.empty,
      const TextEditingValue(
        text: '15 000',
        selection: TextSelection.collapsed(offset: 2),
      ),
    );
    expect(v.text, '15 000');
    expect(v.selection.baseOffset, 2);
  });
}
