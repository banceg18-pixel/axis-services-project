import 'package:flutter/material.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';

const methodLabels = {
  'mm': 'Mobile money',
  'card': 'Carte',
  'transfer': 'Virement',
};

class MerchantResult {
  MerchantResult(
    this.offer,
    this.monthly,
    this.commission,
    this.payout,
    this.discountPct,
  );
  final MerchantOffer offer;
  final double monthly, commission, payout, discountPct;
}

/// Coût mensuel estimé d'une offre (F10-02). Le volume est réparti à parts égales entre les moyens choisis.
MerchantResult? merchantCost(
  MerchantOffer o, {
  required double volume,
  required double basket,
  required Set<String> methods,
}) {
  final usable = methods.where(o.pct.containsKey).toList();
  if (usable.isEmpty) return null;
  final discount = o.volumeTiers
      .where((t) => volume >= t.$1)
      .fold(0.0, (a, t) => t.$2 > a ? t.$2 : a);
  final share = volume / methods.length;
  final commission =
      usable.fold(
        0.0,
        (sum, m) => sum + share * (o.pct[m]! - discount).clamp(0, 1),
      ) +
      (basket > 0 ? volume / basket * o.fixedPerTx : 0);
  final payout = volume * o.payoutPct;
  return MerchantResult(
    o,
    commission + payout + o.monthlyFee,
    commission,
    payout,
    discount,
  );
}

/// F10 — Comparateur pour les marchands (parcours P4, opération OP8).
class MerchantsScreen extends StatefulWidget {
  const MerchantsScreen({super.key});
  @override
  State<MerchantsScreen> createState() => _MerchantsScreenState();
}

class _MerchantsScreenState extends State<MerchantsScreen> {
  late String country =
      App.read(context).repo.country(App.read(context).residence).westAfrica
      ? App.read(context).residence
      : 'BJ';
  final volume = TextEditingController(text: '2 000 000'),
      basket = TextEditingController(text: '15 000');
  Set<String> methods = {'mm'};
  List<MerchantResult>? results;

  @override
  void dispose() {
    volume.dispose();
    basket.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final cur = s.repo.country(country).currency;
    final v = parseAmount(volume.text), b = parseAmount(basket.text);
    return Screen(
      top: const TopBar(title: 'Comparateur marchands'),
      bottom: results == null
          ? Btn(
              'Estimer mes frais',
              onPressed: v == null || v <= 0 || methods.isEmpty
                  ? null
                  : () => _run(s, v, b ?? 0),
            )
          : Btn(
              'Exporter en PDF',
              icon: Icons.picture_as_pdf_outlined,
              onPressed: () => _pdf(s, cur, v!, b ?? 0),
            ),
      children: [
        const Text(
          'Combien vous coûte l\'encaissement de vos ventes, selon la solution choisie ?',
          style: TextStyle(color: C.muted, fontSize: 15),
        ),
        AppCard(
          onTap: () async {
            final c = await pickCountry(
              context,
              title: 'Pays de votre commerce',
              where: (c) => !s.repo.country(c).europe,
            );
            if (c != null) {
              setState(() {
                country = c;
                results = null;
              });
            }
          },
          child: Row(
            children: [
              Flag(country),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  s.repo.country(country).name,
                  style: const TextStyle(fontWeight: FontWeight.w600),
                ),
              ),
              const Icon(Icons.expand_more_rounded),
            ],
          ),
        ),
        TextField(
          controller: volume,
          keyboardType: TextInputType.number,
          inputFormatters: const [AmountInput()],
          onChanged: (_) => setState(() => results = null),
          decoration: InputDecoration(
            labelText: 'Volume mensuel encaissé',
            suffixText: symbol(cur),
          ),
        ),
        TextField(
          controller: basket,
          keyboardType: TextInputType.number,
          inputFormatters: const [AmountInput()],
          onChanged: (_) => setState(() => results = null),
          decoration: InputDecoration(
            labelText: 'Panier moyen',
            suffixText: symbol(cur),
          ),
        ),
        const Text(
          'Moyens de paiement souhaités',
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: C.muted,
          ),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final e in methodLabels.entries)
              Pill(
                e.value,
                selected: methods.contains(e.key),
                onTap: () => setState(() {
                  final m = {...methods};
                  if (!m.remove(e.key)) m.add(e.key);
                  methods = m;
                  results = null;
                }),
              ),
          ],
        ),
        if (results != null) ...[
          SectionTitle(
            results!.isEmpty
                ? 'Aucune solution pour ce pays'
                : 'Coût mensuel estimé',
          ),
          for (final (i, r) in results!.indexed)
            AppCard(
              color: i == 0 ? C.mint : C.surface,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Initials(
                        r.offer.name.substring(0, 2).toUpperCase(),
                        square: true,
                        size: 44,
                        bg: i == 0 ? C.surface : C.sand,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              r.offer.name,
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            Text(
                              '${r.offer.type.label} · reversement ${r.offer.settlementLabel}',
                              style: const TextStyle(
                                fontSize: 13,
                                color: C.muted,
                              ),
                            ),
                          ],
                        ),
                      ),
                      if (i == 0) const Tag('Moins cher'),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    money(r.monthly, cur),
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w700,
                      fontFeatures: tabular,
                    ),
                  ),
                  Text(
                    [
                      'Commissions ${money(r.commission, cur)}',
                      if (r.payout > 0) 'versement ${money(r.payout, cur)}',
                      if (r.offer.monthlyFee > 0)
                        'abonnement ${money(r.offer.monthlyFee, cur)}',
                      if (r.discountPct > 0)
                        'remise volume −${pct(r.discountPct, decimals: 1)}',
                    ].join(' · '),
                    style: const TextStyle(fontSize: 13, color: C.muted),
                  ),
                  Text(
                    r.offer.pct.entries
                        .map(
                          (e) =>
                              '${methodLabels[e.key]} ${pct(e.value, decimals: 1)}',
                        )
                        .join(' · '),
                    style: const TextStyle(fontSize: 12, color: C.muted),
                  ),
                ],
              ),
            ),
          const Text(
            'Estimation à partir de grilles de démonstration. Vérifiez les conditions auprès de chaque solution.',
            style: TextStyle(fontSize: 12, color: C.muted),
          ),
        ],
      ],
    );
  }

  void _run(AppState s, double v, double b) => setState(() {
    results = [
      for (final o in s.repo.merchantOffers.where(
        (o) => o.countries.contains(country),
      ))
        ?merchantCost(o, volume: v, basket: b, methods: methods),
    ]..sort((a, b) => a.monthly.compareTo(b.monthly));
  });

  Future<void> _pdf(AppState s, String cur, double v, double b) async {
    final doc = pw.Document();
    doc.addPage(
      pw.Page(
        build: (_) => pw.Column(
          crossAxisAlignment: pw.CrossAxisAlignment.start,
          children: [
            pw.Text(
              'Comparatif des frais d\'encaissement',
              style: pw.TextStyle(fontSize: 20, fontWeight: pw.FontWeight.bold),
            ),
            pw.SizedBox(height: 6),
            pw.Text(
              '${s.repo.country(country).name} · volume ${money(v, cur)} / mois · panier ${money(b, cur)} · ${methods.map((m) => methodLabels[m]).join(', ')}',
            ),
            pw.Text(
              'Édité le ${day(DateTime.now())} · grilles de démonstration',
            ),
            pw.SizedBox(height: 16),
            pw.TableHelper.fromTextArray(
              headers: [
                'Solution',
                'Coût mensuel',
                'Commissions',
                'Reversement',
              ],
              data: [
                for (final r in results!)
                  [
                    r.offer.name,
                    money(r.monthly, cur),
                    money(r.commission, cur),
                    r.offer.settlementLabel,
                  ],
              ],
            ),
          ],
        ),
      ),
    );
    await Printing.sharePdf(
      bytes: await doc.save(),
      filename: 'comparatif-encaissement.pdf',
    );
  }
}
