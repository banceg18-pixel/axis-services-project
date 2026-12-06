import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import '../data/repository.dart';
import '../engine.dart';
import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'compare.dart';
import 'detail.dart';
import 'follows.dart';

enum Sort {
  received('Montant reçu à dépense égale'),
  cost('Coût total'),
  speed('Rapidité'),
  rating('Note des utilisateurs');

  const Sort(this.label);
  final String label;
}

/// F1.b / F1.c — Résultats classés, filtres et tri (maquettes « Résultats »).
class ResultsScreen extends StatefulWidget {
  const ResultsScreen({super.key, required this.req});
  final SimRequest req;
  @override
  State<ResultsScreen> createState() => _ResultsScreenState();
}

class _ResultsScreenState extends State<ResultsScreen> {
  ({List<Quote> available, List<Quote> unavailable})? data;
  DateTime? offlineAt;
  bool noData = false;
  Sort sort = Sort.received;
  String filter = 'all';

  String get key => '${widget.req.from}-${widget.req.to}';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final s = App.read(context);
    setState(() {
      data = null;
      noData = false;
    });
    try {
      final r = await s.repo.quotes(widget.req, sentToday: s.sentToday);
      if (!mounted) return;
      setState(() {
        data = r;
        offlineAt = null;
      });
      _remember(s, r.available);
    } on OfflineException {
      final at = s.cache[key];
      if (!mounted) return;
      setState(() {
        offlineAt = at;
        noData = at == null;
        if (at != null)
          data = s.repo.cachedQuotes(widget.req, at, sentToday: s.sentToday);
      });
    }
  }

  void _remember(AppState s, List<Quote> qs) {
    s.cache[key] = DateTime.now();
    s.record(widget.req, qs, DateTime.now());
  }

  bool _keep(Quote q) => switch (filter) {
    'all' => true,
    'fast' => q.product.delayMinutes <= 60,
    'ussd' => (q.product.ussd ?? q.provider.ussd) != null,
    _ => q.provider.type.name == filter,
  };

  List<Quote> _sorted(List<Quote> qs) => switch (sort) {
    Sort.received => qs,
    Sort.cost => [...qs]..sort((a, b) => a.cost.compareTo(b.cost)),
    Sort.speed => [
      ...qs,
    ]..sort((a, b) => a.product.delayMinutes.compareTo(b.product.delayMinutes)),
    Sort.rating =>
      [...qs]..sort(
        (a, b) => (b.provider.rating ?? 0).compareTo(a.provider.rating ?? 0),
      ),
  };

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final r = widget.req;
    final from = s.repo.country(r.from), to = s.repo.country(r.to);
    final inputCur = r.inverse ? to.currency : from.currency;
    final subtitle = r.from == r.to
        ? '${from.name} · ${money(r.amount, inputCur)}'
        : '${from.name} → ${to.name} · ${r.inverse ? 'reçoit ' : ''}${money(r.amount, inputCur)}';
    final d = data;
    final ranked = d?.available ?? const <Quote>[];
    final best = Engine.best(ranked);
    final visible = _sorted(ranked.where(_keep).toList());
    final others = visible.where((q) => q != best || !_keep(best!)).toList();
    final showBest = best != null && _keep(best);
    final types = {for (final q in ranked) q.provider.type};
    final uemoaNational = r.from == r.to && from.uemoa;

    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            TopBar(
              title: 'Résultats',
              subtitle: subtitle,
              action: RoundIconButton(
                Icons.ios_share_rounded,
                tooltip: 'Partager',
                onTap: best == null ? null : () => _share(best),
              ),
            ),
            SizedBox(
              height: 52,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
                children: [
                  Pill(
                    'Trier',
                    icon: Icons.sort_rounded,
                    selected: sort != Sort.received,
                    onTap: _pickSort,
                  ),
                  const SizedBox(width: 8),
                  for (final (k, label) in [
                    ('all', 'Tous'),
                    ('fast', 'Moins d\'1 h'),
                    ('ussd', 'USSD'),
                    for (final t in types) (t.name, t.label),
                  ]) ...[
                    Pill(
                      label,
                      selected: filter == k,
                      onTap: () => setState(() => filter = k),
                    ),
                    const SizedBox(width: 8),
                  ],
                ],
              ),
            ),
            Expanded(
              child: d == null && !noData
                  ? const SingleChildScrollView(
                      padding: EdgeInsets.fromLTRB(20, 4, 20, 32),
                      child: SkeletonCards(count: 4, hero: true),
                    )
                  : noData
                  ? ListView(
                      padding: const EdgeInsets.all(20),
                      children: [
                        EmptyState(
                          icon: Icons.cloud_off_rounded,
                          title: 'Pas de connexion',
                          text: 'Aucun tarif enregistré sur cet appareil pour ce trajet. Réessayez une fois connecté.',
                          action: 'Réessayer',
                          onAction: _load,
                        ),
                      ],
                    )
                  : RefreshIndicator(
                      onRefresh: _load,
                      color: C.forest,
                      child: ListView(
                        padding: const EdgeInsets.fromLTRB(20, 4, 20, 32),
                        children: [
                          Stagger(
                            gap: 12,
                            children: [
                              if (offlineAt != null)
                                InfoBanner(
                                  icon: Icons.cloud_off_rounded,
                                  title:
                                      'Hors ligne — prix vérifiés le ${dayTime(offlineAt!)}',
                                  text: 'Derniers tarifs connus. Ils peuvent avoir changé.',
                                  color: C.rel['C']!.$2,
                                  fg: C.rel['C']!.$1,
                                ),
                              if (uemoaNational)
                                _FreeCounterBanner(network: r.senderNetwork),
                              if (ranked.isEmpty)
                                EmptyState(
                                  icon: Icons.search_off_rounded,
                                  title: 'Aucune option pour ce trajet',
                                  text: 'Essayez un autre mode de réception ou un autre montant.',
                                  action: 'Modifier la recherche',
                                  onAction: () => Navigator.pushReplacement(
                                    context,
                                    MaterialPageRoute(
                                      builder: (_) => CompareScreen(initial: r),
                                    ),
                                  ),
                                ),
                              if (showBest) _BestCard(best, req: r),
                              if (visible.isEmpty && ranked.isNotEmpty)
                                const Text(
                                  'Aucune option ne correspond à ce filtre.',
                                  style: TextStyle(color: C.muted),
                                ),
                              if (others.isNotEmpty)
                                SectionTitle(
                                  showBest
                                      ? '${others.length} autre${others.length > 1 ? 's' : ''} option${others.length > 1 ? 's' : ''}'
                                      : 'Options',
                                ),
                              for (final q in others) QuoteRow(q, req: r),
                              if (d!.unavailable.isNotEmpty) ...[
                                const SectionTitle(
                                  'Indisponibles pour ce montant',
                                ),
                                for (final q in d.unavailable)
                                  AppCard(
                                    color: C.dangerSoft,
                                    child: Row(
                                      children: [
                                        Logo(
                                          q.provider,
                                          square: true,
                                          size: 44,
                                          bg: C.surface,
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                q.provider.name,
                                                style: const TextStyle(
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                              Text(
                                                q.unavailable!,
                                                style: const TextStyle(
                                                  fontSize: 13,
                                                  color: C.danger,
                                                  fontWeight: FontWeight.w500,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                              ],
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  Expanded(
                                    child: Btn(
                                      s.isFavCorridor(r.from, r.to)
                                          ? 'Favori'
                                          : 'Ajouter aux favoris',
                                      icon: s.isFavCorridor(r.from, r.to)
                                          ? Icons.star_rounded
                                          : Icons.star_outline_rounded,
                                      style: BtnStyle.outline,
                                      height: 48,
                                      onPressed: () async {
                                        if (await requireAccount(context))
                                          s.toggleFavCorridor(r.from, r.to);
                                      },
                                    ),
                                  ),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Btn(
                                      'Créer une alerte',
                                      icon: Icons.notifications_active_outlined,
                                      style: BtnStyle.outline,
                                      height: 48,
                                      onPressed: () async {
                                        if (await requireAccount(context) &&
                                            context.mounted) {
                                          showAlertSheet(
                                            context,
                                            from: r.from,
                                            to: r.to,
                                            current: best?.received,
                                          );
                                        }
                                      },
                                    ),
                                  ),
                                ],
                              ),
                              Btn(
                                'Modifier la recherche',
                                style: BtnStyle.ghost,
                                height: 48,
                                onPressed: () => Navigator.pushReplacement(
                                  context,
                                  MaterialPageRoute(
                                    builder: (_) => CompareScreen(initial: r),
                                  ),
                                ),
                              ),
                              const Text(
                                'Classement par coût total, sans critère commercial. Les liens d\'affiliation sont signalés. Données de démonstration.',
                                textAlign: TextAlign.center,
                                style: TextStyle(fontSize: 12, color: C.muted),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  void _pickSort() async {
    final v = await showModalBottomSheet<Sort>(
      context: context,
      builder: (ctx) => SafeArea(
        child: RadioGroup<Sort>(
          groupValue: sort,
          onChanged: (v) => Navigator.pop(ctx, v),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Trier par', style: Theme.of(ctx).textTheme.titleMedium),
              for (final o in Sort.values)
                RadioListTile<Sort>(
                  value: o,
                  title: Text(o.label),
                  activeColor: C.forest,
                ),
            ],
          ),
        ),
      ),
    );
    if (v != null) setState(() => sort = v);
  }

  void _share(Quote best) {
    final r = widget.req, s = App.read(context);
    final corridor = r.from == r.to
        ? s.repo.country(r.from).name
        : '${s.repo.country(r.from).name} → ${s.repo.country(r.to).name}';
    SharePlus.instance.share(
      ShareParams(
        text:
            '$corridor, ${money(best.sent, best.sendCurrency)} : le moins cher est ${best.provider.name}. '
            'Le destinataire reçoit ${money(best.received, best.receiveCurrency)} (coût total ${pct(best.costPct)}), '
            'prix ${relLabels[best.reliability]!.toLowerCase()} ${ago(best.verifiedAt)}.\n'
            'https://example.com/c/${r.from}-${r.to}?m=${r.amount.round()}',
      ),
    );
  }
}

/// Carte héros de la meilleure offre (fond forêt).
class _BestCard extends StatelessWidget {
  const _BestCard(this.q, {required this.req});
  final Quote q;
  final SimRequest req;
  @override
  Widget build(BuildContext context) => Press(
    onTap: () => push(context, DetailScreen(quote: q, req: req)),
    child: Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: C.forest,
        borderRadius: BorderRadius.circular(R.xl),
        boxShadow: shadowFloat,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Logo(
                q.provider,
                square: true,
                size: 44,
                bg: Colors.white.withValues(alpha: .12),
                fg: Colors.white,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      q.provider.name,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: Colors.white,
                      ),
                    ),
                    Text(
                      '${q.product.label} · ${q.product.delayLabel}',
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                        color: C.onForestMuted,
                      ),
                    ),
                  ],
                ),
              ),
              const Tag('Moins cher'),
            ],
          ),
          const SizedBox(height: 14),
          Text(
            req.inverse
                ? 'Vous envoyez ${money(q.sent, q.sendCurrency)}, il reçoit'
                : (req.includeWithdrawal
                      ? 'Après retrait, il garde'
                      : 'Votre destinataire reçoit'),
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: C.onForestMuted,
            ),
          ),
          BigAmount(q.received, q.receiveCurrency, color: Colors.white),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Coût total ${pct(q.costPct)} · ${money(q.cost, q.sendCurrency)}',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: C.onForestMuted,
                    fontFeatures: tabular,
                  ),
                ),
              ),
              Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: C.lime,
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 6),
              Text(
                '${q.reliability} · ${ago(q.verifiedAt)}',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: C.onForestMuted,
                ),
              ),
            ],
          ),
          if (q.product.affiliate) ...[
            const SizedBox(height: 10),
            const Text(
              'Lien d\'affiliation : nous pouvons être rémunérés, sans effet sur le classement.',
              style: TextStyle(fontSize: 12, color: C.onForestMuted),
            ),
          ],
          if (q.promo != null) ...[
            const SizedBox(height: 12),
            _PromoBox(q, dark: true),
          ],
        ],
      ),
    ),
  );
}

/// Ligne d'option dans la liste (maquette : logo, coût, montant reçu, fiabilité).
class QuoteRow extends StatelessWidget {
  const QuoteRow(this.q, {super.key, required this.req});
  final Quote q;
  final SimRequest req;
  @override
  Widget build(BuildContext context) => AppCard(
    onTap: () => push(context, DetailScreen(quote: q, req: req)),
    border: q.reliability == 'D' ? C.line : null,
    child: Column(
      children: [
        Row(
          children: [
            Logo(q.provider, square: true, size: 44),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Wrap(
                    spacing: 6,
                    children: [
                      if (q.promo != null)
                        const Tag('Promo', bg: C.promoSoft, fg: C.promo),
                      if ((q.product.ussd ?? q.provider.ussd) != null)
                        const Tag('USSD', bg: C.sand, fg: C.ink),
                      if (q.product.affiliate)
                        const Tag('Affiliation', bg: C.sand, fg: C.muted),
                    ],
                  ),
                  Text(
                    q.provider.name,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    'Coût ${pct(q.costPct)} · ${q.reliability == 'D' ? 'à confirmer' : q.product.delayLabel}',
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: C.muted,
                      fontFeatures: tabular,
                    ),
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  amount(q.received, q.receiveCurrency),
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    fontFeatures: tabular,
                  ),
                ),
                const SizedBox(height: 4),
                RelBadge(q.reliability),
              ],
            ),
          ],
        ),
        if (q.promo != null) ...[const SizedBox(height: 12), _PromoBox(q)],
      ],
    ),
  );
}

/// Promotion affichée à part du tarif standard (F1-06).
class _PromoBox extends StatelessWidget {
  const _PromoBox(this.q, {this.dark = false});
  final Quote q;
  final bool dark;
  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: C.promoSoft,
      borderRadius: BorderRadius.circular(R.md),
    ),
    child: Text.rich(
      TextSpan(
        children: [
          TextSpan(
            text: '${q.product.promo!.label} : ',
            style: const TextStyle(fontWeight: FontWeight.w700),
          ),
          TextSpan(text: '${promoEffect(q)} ${q.product.promo!.conditions}'),
        ],
      ),
      style: const TextStyle(fontSize: 13, color: C.promo, height: 1.4),
    ),
  );
}

/// F4 — Compteur de gratuité PI-SPI (bandeau).
class _FreeCounterBanner extends StatelessWidget {
  const _FreeCounterBanner({this.network});
  final String? network;
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final name = network == null ? null : s.repo.providers[network]!.name;
    final sent = network == null ? 0.0 : (s.sentToday[network] ?? 0);
    final left = (piSpiFreeThreshold - sent)
        .clamp(0, piSpiFreeThreshold)
        .toDouble();
    return InfoBanner(
      icon: Icons.timelapse_rounded,
      title: network == null
          ? 'Envois gratuits du jour : 8 000 FCFA par opérateur'
          : 'Il vous reste ${money(left, 'XOF')} d\'envois gratuits aujourd\'hui',
      text: network == null
          ? 'Vers un autre réseau. La réception reste gratuite.'
          : 'Chez $name, vers un autre réseau. La réception reste gratuite.',
      action: 'Comment ça marche',
      onTap: () => showFreeCounterSheet(context, network: network),
    );
  }
}

void showFreeCounterSheet(BuildContext context, {String? network}) {
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    builder: (_) => _FreeCounterSheet(network: network),
  );
}

class _FreeCounterSheet extends StatefulWidget {
  const _FreeCounterSheet({this.network});
  final String? network;
  @override
  State<_FreeCounterSheet> createState() => _FreeCounterSheetState();
}

class _FreeCounterSheetState extends State<_FreeCounterSheet> {
  late String? net = widget.network;
  final ctrl = TextEditingController();

  @override
  void dispose() {
    ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final mm = s.repo.providers.values
        .where(
          (p) =>
              p.type == ProviderType.mobileMoney &&
              p.countries.any((c) => s.repo.country(c).uemoa),
        )
        .toList();
    final sent = net == null ? 0.0 : (s.sentToday[net] ?? 0);
    final rates = {
      for (final p in s.repo.products.where((p) => p.interop && p.piSpi))
        s.repo.providers[p.providerId]!.name: (p.piSpiRate, p.piSpiWhole),
    };
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        0,
        20,
        20 + MediaQuery.of(context).viewInsets.bottom,
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Compteur de gratuité',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 8),
            const Text(
              'Dans l\'UEMOA, vos envois vers un autre opérateur sont gratuits jusqu\'à 8 000 FCFA cumulés par jour et par opérateur. '
              'Au-delà, chaque opérateur peut prendre entre 0 et 0,8 %. La réception est toujours gratuite. '
              'À partir du 1er juin 2027, la règle s\'étend aux transferts entre pays de l\'UEMOA.',
              style: TextStyle(color: C.muted, height: 1.45),
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final p in mm)
                  Pill(
                    p.name,
                    leading: Logo(p, size: 24),
                    selected: net == p.id,
                    onTap: () => setState(() => net = p.id),
                  ),
              ],
            ),
            if (net != null) ...[
              const SizedBox(height: 16),
              Text(
                'Envoyé aujourd\'hui : ${money(sent, 'XOF')} sur 8 000',
                style: const TextStyle(
                  fontWeight: FontWeight.w600,
                  fontFeatures: tabular,
                ),
              ),
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(R.pill),
                child: LinearProgressIndicator(
                  value: (sent / piSpiFreeThreshold).clamp(0, 1),
                  minHeight: 10,
                  backgroundColor: C.mint,
                  color: sent >= piSpiFreeThreshold ? C.rel['C']!.$1 : C.forest,
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: ctrl,
                      keyboardType: TextInputType.number,
                      inputFormatters: const [AmountInput()],
                      decoration: const InputDecoration(
                        labelText: 'Déclarer un envoi (FCFA)',
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  SizedBox(
                    width: 110,
                    child: Btn(
                      'Ajouter',
                      height: 56,
                      onPressed: () {
                        final v = parseAmount(ctrl.text);
                        if (v == null || v <= 0) return;
                        s.declareSent(net!, v);
                        ctrl.clear();
                      },
                    ),
                  ),
                ],
              ),
              TextButton(
                onPressed: () => s.resetSent(net!),
                style: TextButton.styleFrom(foregroundColor: C.leaf),
                child: const Text('Remettre à zéro pour aujourd\'hui'),
              ),
            ],
            const SizedBox(height: 8),
            Text(
              'Taux appliqués au-delà du seuil',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            for (final e in rates.entries)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 6),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        e.key,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ),
                    Text(
                      '${pct(e.value.$1, decimals: 1)} ${e.value.$2 ? 'sur tout le montant' : 'au-delà du seuil'}',
                      style: const TextStyle(color: C.muted),
                    ),
                  ],
                ),
              ),
            const Text(
              'Le compteur se base sur ce que vous déclarez ou sur vos reçus partagés. Il repart à zéro chaque jour.',
              style: TextStyle(fontSize: 12, color: C.muted),
            ),
          ],
        ),
      ),
    );
  }
}
