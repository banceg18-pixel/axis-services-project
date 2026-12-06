import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

class ReceiptFields {
  ReceiptFields({
    this.providerId,
    this.op,
    this.amount,
    this.fee,
    this.tax,
    this.date,
  });
  String? providerId;
  OpType? op;
  double? amount, fee, tax;
  String? date;
}

final _money =
    r'(\d{1,3}(?:[ .  ]\d{3})+|\d+)(?:,\d+)?\s*(?:FCFA|F\s?CFA|XOF|F\b)';

double? _num(String? s) =>
    s == null ? null : parseAmount(s.replaceAll('.', ' '));

/// Extrait prestataire, type, montant, frais, taxes et date d'un SMS de confirmation (F7-02).
ReceiptFields parseReceipt(String text, Iterable<Provider> providers) {
  final t = text.toLowerCase();
  final f = ReceiptFields();
  for (final p in providers) {
    if (t.contains(p.name.toLowerCase()) ||
        t.contains(p.name.split(' ').first.toLowerCase())) {
      f.providerId = p.id;
      break;
    }
  }
  f.amount =
      _num(
        RegExp(
          '(?:transfert|envoi|retrait|depot|dépôt|paiement|montant)[^0-9]{0,30}$_money',
          caseSensitive: false,
        ).firstMatch(text)?.group(1),
      ) ??
      _num(RegExp(_money, caseSensitive: false).firstMatch(text)?.group(1));
  f.fee = _num(
    RegExp(
      'frais[^0-9]{0,20}$_money',
      caseSensitive: false,
    ).firstMatch(text)?.group(1),
  );
  f.tax = _num(
    RegExp(
      '(?:taxe|tva)[^0-9]{0,20}$_money',
      caseSensitive: false,
    ).firstMatch(text)?.group(1),
  );
  f.date = RegExp(r'\b(\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})\b')
      .firstMatch(text)
      ?.group(1);
  f.op = t.contains('retrait')
      ? OpType.op3
      : (t.contains('paiement') || t.contains('facture')
            ? OpType.op4
            : OpType.op2);
  return f;
}

/// Masque numéros de téléphone, noms et références avant tout envoi (F7-03).
String maskReceipt(String text) => text
    .replaceAllMapped(RegExp(r'\+?\d[\d ]{7,}\d'), (m) => '•' * 6)
    .replaceAllMapped(
      RegExp(
        r'\b(ref|réf|id|txn|transaction)\b\s*[:.]?\s*[A-Z0-9.-]{4,}',
        caseSensitive: false,
      ),
      (m) => '${m.group(1)} ••••',
    )
    .replaceAllMapped(
      RegExp(
        r"\b(à|a|de|from|to|pour)\s+([A-ZÀ-Ý][\wÀ-ÿ'-]+(?:\s+[A-ZÀ-Ý][\wÀ-ÿ'-]+)*)",
      ),
      (m) => '${m.group(1)} [nom masqué]',
    );

/// F7.a — Partager un reçu (parcours P5).
/// shortcut: lecture du texte d'un SMS collé ; la lecture d'une capture (ML Kit, sur l'appareil) viendra avec la version mobile native.
class ReceiptScreen extends StatefulWidget {
  const ReceiptScreen({super.key});
  @override
  State<ReceiptScreen> createState() => _ReceiptScreenState();
}

class _ReceiptScreenState extends State<ReceiptScreen> {
  final raw = TextEditingController();
  ReceiptFields? fields;
  String masked = '';
  bool busy = false;
  late final amountCtrl = TextEditingController(),
      feeCtrl = TextEditingController(),
      taxCtrl = TextEditingController(),
      dateCtrl = TextEditingController();

  @override
  void dispose() {
    for (final c in [raw, amountCtrl, feeCtrl, taxCtrl, dateCtrl]) {
      c.dispose();
    }
    super.dispose();
  }

  void _read() {
    final s = App.read(context);
    final f = parseReceipt(raw.text, s.repo.providers.values);
    setState(() {
      fields = f;
      masked = maskReceipt(raw.text);
      amountCtrl.text = f.amount == null ? '' : num0(f.amount!);
      feeCtrl.text = f.fee == null ? '' : num0(f.fee!);
      taxCtrl.text = f.tax == null ? '' : num0(f.tax!);
      dateCtrl.text = f.date ?? '';
    });
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final f = fields;
    return Screen(
      top: TopBar(
        title: 'Partager un reçu',
        close: true,
        onBack: f == null ? null : () => setState(() => fields = null),
      ),
      bottom: f == null
          ? Btn(
              'Lire le reçu',
              onPressed: raw.text.trim().length < 10 ? null : _read,
            )
          : Btn(
              'Envoyer',
              busy: busy,
              onPressed:
                  f.providerId == null || parseAmount(amountCtrl.text) == null
                  ? null
                  : () => _send(s, f),
            ),
      children: f == null
          ? [
              const InfoBanner(
                icon: Icons.verified_user_outlined,
                title: 'Vos reçus rendent les prix plus justes',
                text: 'Le texte est lu sur votre téléphone. Numéros, noms et références sont masqués avant l\'envoi ; l\'image n\'est jamais conservée.',
              ),
              TextField(
                controller: raw,
                minLines: 5,
                maxLines: 10,
                onChanged: (_) => setState(() {}),
                decoration: const InputDecoration(
                  labelText: 'Texte du SMS de confirmation',
                  alignLabelWithHint: true,
                  hintText: 'Ex. : Transfert de 50 000 FCFA vers 97 00 00 00 reussi. Frais : 250 FCFA. MTN MoMo. 28/11/2026',
                ),
              ),
              Btn(
                'Coller depuis le presse-papiers',
                icon: Icons.content_paste_rounded,
                style: BtnStyle.outline,
                height: 48,
                onPressed: () async {
                  final d = await Clipboard.getData(Clipboard.kTextPlain);
                  if (d?.text != null) setState(() => raw.text = d!.text!);
                },
              ),
            ]
          : [
              const Text(
                'Vérifiez les informations extraites',
                style: TextStyle(fontSize: 17, fontWeight: FontWeight.w600),
              ),
              DropdownButtonFormField<String>(
                initialValue: f.providerId,
                decoration: const InputDecoration(labelText: 'Prestataire'),
                items: [
                  for (final p in s.repo.providers.values)
                    DropdownMenuItem(value: p.id, child: Text(p.name)),
                ],
                onChanged: (v) => setState(() => f.providerId = v),
              ),
              DropdownButtonFormField<OpType>(
                initialValue: f.op,
                decoration: const InputDecoration(
                  labelText: 'Type d\'opération',
                ),
                items: [
                  for (final o in OpType.values)
                    DropdownMenuItem(
                      value: o,
                      child: Text(o.label, overflow: TextOverflow.ellipsis),
                    ),
                ],
                onChanged: (v) => setState(() => f.op = v),
                isExpanded: true,
              ),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: amountCtrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: const [AmountInput()],
                      onChanged: (_) => setState(() {}),
                      decoration: const InputDecoration(labelText: 'Montant'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      controller: feeCtrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: const [AmountInput()],
                      decoration: const InputDecoration(labelText: 'Frais'),
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: taxCtrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: const [AmountInput()],
                      decoration: const InputDecoration(labelText: 'Taxes'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      controller: dateCtrl,
                      keyboardType: TextInputType.datetime,
                      decoration: const InputDecoration(labelText: 'Date'),
                    ),
                  ),
                ],
              ),
              const SectionTitle('Texte envoyé (masqué)'),
              AppCard(
                color: C.sand,
                child: Text(
                  masked,
                  style: const TextStyle(fontSize: 13, height: 1.45),
                ),
              ),
            ],
    );
  }

  Future<void> _send(AppState s, ReceiptFields f) async {
    if (!await requireAccount(
      context,
      reason: 'Un compte permet de suivre vos contributions et vos points.',
    ))
      return;
    setState(() => busy = true);
    await s.repo.submit();
    final p = s.repo.providers[f.providerId]!;
    final amt = parseAmount(amountCtrl.text)!;
    s.update(
      () => s.contributions.insert(
        0,
        Contribution(
          'receipt',
          'Reçu · ${p.name} · ${money(amt, 'XOF')}',
          DateTime.now(),
          points: 10,
        ),
      ),
    );
    // Un envoi entre opérateurs déclaré par reçu alimente le compteur de gratuité (F4-01).
    if (f.op == OpType.op2 && p.type == ProviderType.mobileMoney)
      s.declareSent(p.id, amt);
    if (!mounted) return;
    Navigator.pop(context);
    toast(context, 'Merci ! Reçu envoyé : 10 points une fois vérifié.');
  }
}

/// F7.c — Mes contributions et points.
class ContributionsScreen extends StatelessWidget {
  const ContributionsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    return Screen(
      top: const TopBar(title: 'Mes contributions'),
      children: [
        AppCard(
          color: C.forest,
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              const Icon(
                Icons.workspace_premium_rounded,
                color: C.lime,
                size: 36,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${s.points} points',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const Text(
                      'Les récompenses seront annoncées avant la bêta.',
                      style: TextStyle(color: C.onForestMuted),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (s.contributions.isEmpty)
          EmptyState(
            icon: Icons.receipt_long_outlined,
            title: 'Aucune contribution',
            text: 'Partagez un reçu ou signalez un tarif faux pour aider tout le monde à payer le juste prix.',
            action: 'Partager un reçu',
            onAction: () => push(context, const ReceiptScreen()),
          )
        else
          AppCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                for (final c in s.contributions)
                  RowItem(
                    icon: c.kind == 'receipt'
                        ? Icons.receipt_long_outlined
                        : Icons.flag_outlined,
                    title: c.title,
                    subtitle:
                        '${shortDay(c.at)} · ${c.status}${c.points > 0 ? ' · +${c.points} pts' : ''}',
                    divider: c != s.contributions.last,
                  ),
              ],
            ),
          ),
      ],
    );
  }
}
