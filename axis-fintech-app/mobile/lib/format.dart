import 'package:flutter/services.dart';
import 'package:intl/intl.dart';

import 'data/mock_data.dart' as mock;

final _decimals = {for (final c in mock.currencies) c.code: c.decimals};
final _symbols = {for (final c in mock.currencies) c.code: c.symbol};

/// Nombre au format français : espaces fines pour les milliers, virgule décimale.
String num0(double v, {int decimals = 0}) => NumberFormat.decimalPatternDigits(
  locale: 'fr',
  decimalDigits: decimals,
).format(v).replaceAll(' ', ' ');

/// Montant sans devise, avec les décimales de la devise (FCFA à l'unité, 7.2).
String amount(double v, String currency) =>
    num0(v, decimals: _decimals[currency] ?? 2);

/// Montant avec symbole : « 200,00 € », « 130 240 FCFA ».
String money(double v, String currency) =>
    '${amount(v, currency)} ${_symbols[currency] ?? currency}';

String symbol(String currency) => _symbols[currency] ?? currency;

String pct(double ratio, {int decimals = 2}) =>
    '${num0(ratio * 100, decimals: decimals)} %';

/// « il y a 12 min », « il y a 2 j ».
String ago(DateTime t, {DateTime? now}) {
  final d = (now ?? DateTime.now()).difference(t);
  if (d.inMinutes < 1) return 'à l\'instant';
  if (d.inMinutes < 60) return 'il y a ${d.inMinutes} min';
  if (d.inHours < 24) return 'il y a ${d.inHours} h';
  return 'il y a ${d.inDays} j';
}

String day(DateTime t) => DateFormat('d MMM yyyy', 'fr').format(t);
String dayTime(DateTime t) => DateFormat('d MMM à HH:mm', 'fr').format(t);
String shortDay(DateTime t) => DateFormat('d MMM', 'fr').format(t);

/// Lit un montant saisi (« 1 500,50 ») ; null si illisible.
double? parseAmount(String s) =>
    double.tryParse(s.replaceAll(RegExp(r'[\s  ]'), '').replaceAll(',', '.'));

/// Montant proposé par défaut dans le simulateur, selon la devise d'envoi.
double defaultAmount(String currency) => switch (currency) {
  'XOF' => 50000,
  'NGN' => 100000,
  'GNF' => 500000,
  'EUR' || 'GBP' || 'CHF' || 'USD' => 200,
  _ => 1000,
};

/// Regroupe les chiffres pendant la saisie : montants par milliers (« 50 000 », « 1 250,50 »).
class AmountInput extends TextInputFormatter {
  const AmountInput({this.decimals = 0});

  /// Décimales permises par la devise (0 pour le FCFA, 2 pour l'euro).
  final int decimals;

  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue old,
    TextEditingValue value,
  ) {
    final raw = value.text.replaceAll('.', ',');
    final comma = raw.indexOf(',');
    final intDigits = (comma < 0 ? raw : raw.substring(0, comma))
        .replaceAll(RegExp(r'\D'), '')
        .replaceFirst(RegExp(r'^0+(?=\d)'), '');
    final buf = StringBuffer();
    for (var i = 0; i < intDigits.length; i++) {
      if (i > 0 && (intDigits.length - i) % 3 == 0) buf.write(' ');
      buf.write(intDigits[i]);
    }
    if (decimals > 0 && comma >= 0) {
      final dec = raw.substring(comma + 1).replaceAll(RegExp(r'\D'), '');
      buf.write(',${dec.substring(0, dec.length.clamp(0, decimals))}');
    }
    return _keepCursor(value, buf.toString());
  }
}

/// Regroupe un numéro de téléphone par deux chiffres (« 97 12 34 56 »).
/// shortcut: groupes de 2 pour tous les pays ; à adapter par pays (Nigeria en 3-3-4) si besoin.
class PhoneInput extends TextInputFormatter {
  const PhoneInput();
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue old,
    TextEditingValue value,
  ) {
    final digits = value.text.replaceAll(RegExp(r'\D'), '');
    final capped = digits.substring(0, digits.length.clamp(0, 15));
    final buf = StringBuffer();
    for (var i = 0; i < capped.length; i++) {
      if (i > 0 && i % 2 == 0) buf.write(' ');
      buf.write(capped[i]);
    }
    return _keepCursor(value, buf.toString());
  }
}

/// Replace le curseur après le même nombre de chiffres qu'avant la mise en forme.
TextEditingValue _keepCursor(TextEditingValue value, String out) {
  final cursor = value.selection.baseOffset.clamp(0, value.text.length);
  final before = value.text
      .substring(0, cursor)
      .replaceAll(RegExp(r'[^0-9,.]'), '')
      .length;
  var seen = 0, pos = 0;
  while (pos < out.length && seen < before) {
    if (out[pos] != ' ') seen++;
    pos++;
  }
  return TextEditingValue(
    text: out,
    selection: TextSelection.collapsed(offset: pos),
  );
}
