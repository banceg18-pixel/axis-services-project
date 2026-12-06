import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'compare.dart';
import 'content.dart';
import 'receipt.dart';

/// Onglet Prestataires : liste filtrable (F2).
class ProvidersScreen extends StatefulWidget {
  const ProvidersScreen({super.key});
  @override
  State<ProvidersScreen> createState() => _ProvidersScreenState();
}

class _ProvidersScreenState extends State<ProvidersScreen> {
  String query = '';
  String? country;
  ProviderType? type;

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final list =
        s.repo.providers.values
            .where(
              (p) =>
                  (country == null || p.countries.contains(country)) &&
                  (type == null || p.type == type) &&
                  p.name.toLowerCase().contains(query.toLowerCase()),
            )
            .toList()
          ..sort((a, b) => a.name.compareTo(b.name));
    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          const TopBar(title: 'Prestataires'),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
            child: TextField(
              onChanged: (v) => setState(() => query = v),
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search_rounded),
                hintText: 'Rechercher un prestataire',
                labelText: null,
              ),
            ),
          ),
          SizedBox(
            height: 48,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: [
                Pill(
                  country == null
                      ? 'Tous les pays'
                      : s.repo.country(country!).name,
                  icon: Icons.public_rounded,
                  selected: country != null,
                  onTap: () async {
                    final c = await pickCountry(context, title: 'Pays');
                    setState(() => country = c);
                  },
                ),
                for (final t in ProviderType.values.where(
                  (t) => t != ProviderType.aggregator,
                )) ...[
                  const SizedBox(width: 8),
                  Pill(
                    t.label,
                    selected: type == t,
                    onTap: () => setState(() => type = type == t ? null : t),
                  ),
                ],
              ],
            ),
          ),
          Expanded(
            child: Loaded(
              skeleton: const SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(20, 8, 20, 24),
                child: SkeletonCards(count: 6),
              ),
              child: list.isEmpty
                  ? const EmptyState(
                      icon: Icons.search_off_rounded,
                      title: 'Aucun prestataire',
                      text: 'Modifiez la recherche ou les filtres.',
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                      itemCount: list.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 12),
                      itemBuilder: (_, i) {
                        final p = list[i];
                        return AppCard(
                          onTap: () => push(context, ProviderScreen(id: p.id)),
                          child: Row(
                            children: [
                              Logo(p, square: true, size: 48),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      p.name,
                                      style: const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                    Text(
                                      '${p.type.label} · ${p.countries.length} pays',
                                      style: const TextStyle(
                                        fontSize: 13,
                                        color: C.muted,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              if (p.rating != null) ...[
                                const Icon(
                                  Icons.star_rounded,
                                  size: 18,
                                  color: C.leaf,
                                ),
                                Text(
                                  num0(p.rating!, decimals: 1),
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                              if (s.followedProviders.contains(p.id))
                                const Padding(
                                  padding: EdgeInsets.only(left: 8),
                                  child: Icon(
                                    Icons.notifications_active_rounded,
                                    size: 18,
                                    color: C.forest,
                                  ),
                                ),
                            ],
                          ),
                        );
                      },
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

/// F2 — Fiche prestataire : identité, tarifs, contacts, historique, avis.
class ProviderScreen extends StatefulWidget {
  const ProviderScreen({super.key, required this.id});
  final String id;
  @override
  State<ProviderScreen> createState() => _ProviderScreenState();
}

class _ProviderScreenState extends State<ProviderScreen> {
  int tab = 0;

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final p = s.repo.providers[widget.id]!;
    final products = s.repo.productsOf(p.id);
    final following = s.followedProviders.contains(p.id);

    return Screen(
      top: TopBar(
        title: p.name,
        action: RoundIconButton(
          following
              ? Icons.notifications_active_rounded
              : Icons.notifications_none_rounded,
          tooltip: following ? 'Ne plus suivre' : 'Suivre ce prestataire',
          onTap: () async {
            if (await requireAccount(
              context,
              reason: 'Soyez prévenu quand ses tarifs changent.',
            ))
              s.toggleFollow(p.id);
          },
        ),
      ),
      children: [
        AppCard(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Logo(p, square: true, size: 56, bg: C.mint, fg: C.forest),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          p.name,
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        Text(
                          p.type.label,
                          style: const TextStyle(color: C.muted),
                        ),
                      ],
                    ),
                  ),
                  if (p.rating != null)
                    Tag(
                      '${num0(p.rating!, decimals: 1)} / 5',
                      icon: Icons.star_rounded,
                      bg: C.mint,
                    ),
                ],
              ),
              const SizedBox(height: 14),
              _kv('Statut', p.license),
              _kv('Régulateur', p.regulator),
              _kv(
                'Pays',
                p.countries.map((c) => s.repo.country(c).name).join(', '),
              ),
            ],
          ),
        ),
        Row(
          children: [
            Expanded(
              child: Btn(
                'Simuler',
                icon: Icons.calculate_outlined,
                height: 48,
                onPressed: () => push(context, const CompareScreen()),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Btn(
                following ? 'Suivi' : 'Suivre',
                icon: following ? Icons.check_rounded : Icons.add_rounded,
                style: BtnStyle.outline,
                height: 48,
                onPressed: () async {
                  if (await requireAccount(
                    context,
                    reason: 'Soyez prévenu quand ses tarifs changent.',
                  ))
                    s.toggleFollow(p.id);
                },
              ),
            ),
          ],
        ),
        PillTabs(
          labels: const ['Tarifs', 'Contacts', 'Historique', 'Avis'],
          index: tab,
          onChanged: (v) => setState(() => tab = v),
        ),
        Loaded(
          key: ValueKey(tab),
          skeleton: const SkeletonCards(count: 3),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 16,
            children: switch (tab) {
              0 => [
                for (final pr in products) _ProductCard(pr),
                if (products.isEmpty)
                  const Text(
                    'Aucune grille publiée.',
                    style: TextStyle(color: C.muted),
                  ),
              ],
              1 => [_contacts(context, p)],
              2 => [
                if (p.history.isEmpty)
                  const Text(
                    'Aucun changement enregistré.',
                    style: TextStyle(color: C.muted),
                  ),
                for (final h in p.history)
                  AppCard(
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.history_rounded, color: C.leaf),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                day(
                                  DateTime.now().subtract(
                                    Duration(days: h.daysAgo),
                                  ),
                                ),
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: C.muted,
                                ),
                              ),
                              Text(h.text),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
              _ => _reviews(context, s, p),
            },
          ),
        ),
      ],
    );
  }

  Widget _kv(String k, String v) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 3),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 96,
          child: Text(
            k,
            style: const TextStyle(color: C.muted, fontWeight: FontWeight.w500),
          ),
        ),
        Expanded(
          child: Text(v, style: const TextStyle(fontWeight: FontWeight.w600)),
        ),
      ],
    ),
  );

  Widget _contacts(BuildContext context, Provider p) {
    Future<void> open(Uri u) => launchUrl(
      u,
      mode: LaunchMode.externalApplication,
    ).catchError((_) => false);
    return AppCard(
      padding: EdgeInsets.zero,
      child: Column(
        children: [
          if (p.ussd != null)
            RowItem(
              icon: Icons.dialpad_rounded,
              title: 'Code USSD ${p.ussd}',
              subtitle: 'Toucher pour composer',
              onTap: () => open(Uri(scheme: 'tel', path: p.ussd)),
              trailing: IconButton(
                tooltip: 'Copier',
                icon: const Icon(Icons.copy_rounded, color: C.muted),
                onPressed: () {
                  Clipboard.setData(ClipboardData(text: p.ussd!));
                  toast(context, 'Code copié.');
                },
              ),
            ),
          if (p.appLink != null)
            RowItem(
              icon: Icons.phone_iphone_rounded,
              title: 'Application',
              subtitle: p.appLink,
              onTap: () => open(Uri.parse(p.appLink!)),
            ),
          if (p.web != null)
            RowItem(
              icon: Icons.language_rounded,
              title: 'Site web',
              subtitle: p.web,
              onTap: () => open(Uri.parse(p.web!)),
            ),
          if (p.supportPhone != null)
            RowItem(
              icon: Icons.support_agent_rounded,
              title: 'Service client',
              subtitle: p.supportPhone,
              onTap: () => open(Uri(scheme: 'tel', path: p.supportPhone)),
            ),
          if (p.supportEmail != null)
            RowItem(
              icon: Icons.mail_outline_rounded,
              title: 'E-mail',
              subtitle: p.supportEmail,
              divider: false,
              onTap: () => open(Uri(scheme: 'mailto', path: p.supportEmail)),
            ),
        ],
      ),
    );
  }

  List<Widget> _reviews(BuildContext context, AppState s, Provider p) {
    double avg(int Function(Review) f) => p.reviews.isEmpty
        ? 0
        : p.reviews.map(f).reduce((a, b) => a + b) / p.reviews.length;
    final canReview = s.contributions.any(
      (c) => c.kind == 'receipt' && c.title.contains(p.name),
    );
    return [
      if (p.reviews.isNotEmpty)
        AppCard(
          child: Column(
            children: [
              for (final (label, v) in [
                ('Rapidité', avg((r) => r.speed)),
                ('Fiabilité', avg((r) => r.reliability)),
                ('Service client', avg((r) => r.service)),
              ])
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 110,
                        child: Text(
                          label,
                          style: const TextStyle(fontWeight: FontWeight.w500),
                        ),
                      ),
                      Expanded(
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(99),
                          child: LinearProgressIndicator(
                            value: v / 5,
                            minHeight: 8,
                            color: C.forest,
                            backgroundColor: C.mint,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        num0(v, decimals: 1),
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 6),
              Text(
                '${p.reviews.length} avis vérifiés : chaque avis est lié à un reçu.',
                style: const TextStyle(fontSize: 12, color: C.muted),
              ),
            ],
          ),
        ),
      for (final r in p.reviews)
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      r.author,
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                  Text(
                    '${num0(r.mean, decimals: 1)} ★',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: C.leaf,
                    ),
                  ),
                ],
              ),
              Text(
                'il y a ${r.daysAgo} j',
                style: const TextStyle(fontSize: 12, color: C.muted),
              ),
              const SizedBox(height: 6),
              Text(r.text),
              if (r.reply != null)
                Container(
                  margin: const EdgeInsets.only(top: 10),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: C.bg,
                    borderRadius: BorderRadius.circular(R.md),
                  ),
                  child: Text.rich(
                    TextSpan(
                      children: [
                        TextSpan(
                          text: 'Réponse de ${p.name} : ',
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                        TextSpan(text: r.reply),
                      ],
                    ),
                    style: const TextStyle(fontSize: 13),
                  ),
                ),
            ],
          ),
        ),
      if (s.reviewed.contains(p.id))
        const InfoBanner(
          icon: Icons.hourglass_top_rounded,
          title: 'Votre avis est en cours de modération',
        )
      else if (canReview)
        Btn(
          'Laisser un avis',
          icon: Icons.rate_review_outlined,
          onPressed: () => push(context, ReviewScreen(providerId: p.id)),
        )
      else
        InfoBanner(
          icon: Icons.receipt_long_outlined,
          title: 'Seuls les avis liés à un reçu comptent',
          text:
              'Partagez le reçu d\'une opération chez ${p.name} pour pouvoir donner votre avis.',
          action: 'Partager un reçu',
          onTap: () => push(context, const ReceiptScreen()),
        ),
      TextButton(
        onPressed: () => push(context, const ModerationCharterScreen()),
        style: TextButton.styleFrom(foregroundColor: C.leaf),
        child: const Text('Charte de modération des avis'),
      ),
    ];
  }
}

class _ProductCard extends StatelessWidget {
  const _ProductCard(this.p);
  final Product p;
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final rel = s.repo.engine.reliabilityOf(
      p,
      Duration(minutes: (p.verifiedDaysAgo * 1440).round()),
    );
    String corridor(List<String> l) => l
        .map(
          (x) => switch (x) {
            'EU' => 'Europe',
            'WA' => 'Afrique de l\'Ouest',
            'UEMOA' => 'UEMOA',
            _ => s.repo.country(x).name,
          },
        )
        .join(', ');
    final cur = switch (p.from.first) {
      'EU' => 'EUR',
      'WA' || 'UEMOA' => 'XOF',
      final c => s.repo.country(c).currency,
    };
    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  p.label,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              RelBadge(rel),
            ],
          ),
          Text(
            '${corridor(p.from)} → ${corridor(p.to)} · ${p.delayLabel}',
            style: const TextStyle(fontSize: 13, color: C.muted),
          ),
          const SizedBox(height: 10),
          Table(
            columnWidths: const {0: FlexColumnWidth(1.2), 1: FlexColumnWidth()},
            children: [
              const TableRow(
                children: [
                  Padding(
                    padding: EdgeInsets.symmetric(vertical: 4),
                    child: Text(
                      'Montant',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: C.muted,
                      ),
                    ),
                  ),
                  Padding(
                    padding: EdgeInsets.symmetric(vertical: 4),
                    child: Text(
                      'Frais',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: C.muted,
                      ),
                    ),
                  ),
                ],
              ),
              for (final t in p.tiers)
                TableRow(
                  children: [
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Text(
                        '${amount(t.min, cur)} – ${t.max.isInfinite ? '…' : amount(t.max, cur)}',
                        style: const TextStyle(fontFeatures: tabular),
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Text(
                        [
                          if (t.fixed > 0) money(t.fixed, cur),
                          if (t.pct > 0) pct(t.pct),
                          if (t.fixed == 0 && t.pct == 0) 'Gratuit',
                          if (t.minFee > 0) 'min ${money(t.minFee, cur)}',
                          if (t.maxFee.isFinite) 'max ${money(t.maxFee, cur)}',
                        ].join(' · '),
                        style: const TextStyle(
                          fontWeight: FontWeight.w600,
                          fontFeatures: tabular,
                        ),
                      ),
                    ),
                  ],
                ),
            ],
          ),
          if (p.fxMarginPct > 0)
            Text(
              'Marge de change : ${pct(p.fxMarginPct)}',
              style: const TextStyle(fontSize: 13),
            ),
          if (p.piSpi)
            Text(
              'PI-SPI : ${pct(p.piSpiRate, decimals: 1)} ${p.piSpiWhole ? 'sur tout le montant' : 'au-delà du seuil de gratuité'}',
              style: const TextStyle(fontSize: 13),
            ),
          for (final t in p.taxes)
            Text(
              '${t.label} : ${pct(t.rate, decimals: 1)}${t.cap.isFinite ? ', plafonnée à ${money(t.cap, cur)}' : ''}',
              style: const TextStyle(fontSize: 13),
            ),
          if (p.maxPerOp.isFinite)
            Text(
              'Plafond par opération : ${money(p.maxPerOp, cur)}',
              style: const TextStyle(fontSize: 13),
            ),
          const SizedBox(height: 6),
          Text(
            'Source : ${p.source}',
            style: const TextStyle(fontSize: 12, color: C.muted),
          ),
        ],
      ),
    );
  }
}

/// F8 — Laisser un avis vérifié.
class ReviewScreen extends StatefulWidget {
  const ReviewScreen({super.key, required this.providerId});
  final String providerId;
  @override
  State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  final notes = {'Rapidité': 0, 'Fiabilité': 0, 'Service client': 0};
  final text = TextEditingController();
  bool busy = false;

  @override
  void dispose() {
    text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final p = s.repo.providers[widget.providerId]!;
    return Screen(
      top: TopBar(title: 'Votre avis', subtitle: p.name, close: true),
      bottom: Btn(
        'Publier',
        busy: busy,
        onPressed: notes.values.any((v) => v == 0)
            ? null
            : () async {
                if (!await requireAccount(
                  context,
                  reason: 'Un compte est nécessaire pour publier un avis.',
                ))
                  return;
                setState(() => busy = true);
                await s.repo.submit();
                s.update(() => s.reviewed.add(p.id));
                if (context.mounted) {
                  Navigator.pop(context);
                  toast(
                    context,
                    'Merci ! Votre avis sera publié après modération.',
                  );
                }
              },
      ),
      children: [
        for (final k in notes.keys)
          AppCard(
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    k,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ),
                for (var i = 1; i <= 5; i++)
                  IconButton(
                    tooltip: '$k : $i sur 5',
                    onPressed: () => setState(() => notes[k] = i),
                    icon: Icon(
                      i <= notes[k]!
                          ? Icons.star_rounded
                          : Icons.star_outline_rounded,
                      color: C.leaf,
                    ),
                  ),
              ],
            ),
          ),
        TextField(
          controller: text,
          maxLines: 5,
          decoration: const InputDecoration(
            labelText: 'Votre commentaire (facultatif)',
          ),
        ),
        const Text(
          'Votre avis est lié au reçu que vous avez partagé. Il est relu selon notre charte avant publication ; le prestataire peut y répondre.',
          style: TextStyle(fontSize: 13, color: C.muted),
        ),
      ],
    );
  }
}
