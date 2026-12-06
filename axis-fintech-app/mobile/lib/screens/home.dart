import 'package:flutter/material.dart';

import '../engine.dart';
import '../format.dart';
import '../main.dart' show tab, followsTab;
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'compare.dart';
import 'content.dart';
import 'merchants.dart';
import 'receipt.dart';
import 'results.dart';

/// Accueil (maquette « Accueil ») : trajet habituel, actions rapides, économies, derniers trajets.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final last = s.history.firstOrNull;
    final req =
        last?.req ??
        SimRequest(
          from: s.residence,
          to: s.destination,
          amount: defaultAmount(s.repo.country(s.residence).currency),
        );
    final best = Engine.best(
      s.repo.engine
          .compare(
            s.repo.products,
            req,
            now: DateTime.now(),
            sentToday: s.sentToday,
          )
          .available,
    );
    final from = s.repo.country(req.from), to = s.repo.country(req.to);
    final monthSaving = s.savingsIn(DateTime.now());

    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 12, 8),
            child: Row(
              children: [
                // Accès au profil : avatar et nom, comme dans les applications de paiement.
                Expanded(
                  child: Press(
                    onTap: () => tab.value = 3,
                    semanticLabel: 'Mon profil',
                    child: ExcludeSemantics(
                      child: Row(
                        children: [
                          s.user == null
                              ? Container(
                                  width: 44,
                                  height: 44,
                                  decoration: const BoxDecoration(
                                    color: C.mint,
                                    shape: BoxShape.circle,
                                  ),
                                  child: const Icon(
                                    Icons.person_rounded,
                                    color: C.forest,
                                  ),
                                )
                              : Initials(
                                  s.user!.name
                                      .split(' ')
                                      .where((w) => w.isNotEmpty)
                                      .map((w) => w[0])
                                      .take(2)
                                      .join()
                                      .toUpperCase(),
                                  size: 44,
                                  bg: C.forest,
                                  fg: C.accent,
                                ),
                          const SizedBox(width: 12),
                          Flexible(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  s.user?.name ?? 'Invité',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: T.heading,
                                ),
                                if (s.user == null)
                                  Text(
                                    'Se connecter',
                                    style: T.bodyS.copyWith(color: C.muted),
                                  ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                RoundIconButton(
                  Icons.notifications_none_rounded,
                  tooltip: 'Alertes',
                  onTap: () {
                    followsTab.value = 0;
                    tab.value = 2;
                  },
                ),
              ],
            ),
          ),
          Expanded(
            child: Loaded(
              skeleton: const SingleChildScrollView(
                padding: EdgeInsets.fromLTRB(20, 12, 20, 24),
                child: SkeletonCards(count: 3, hero: true),
              ),
              child: ListView(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
                children: [
                  Stagger(
                    gap: 24,
                    children: [
                      _Hero(req: req, best: best, from: from, to: to),
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _Tile(
                            Icons.send_rounded,
                            'Envoyer',
                            () => push(context, const CompareScreen()),
                          ),
                          _Tile(
                            Icons.download_rounded,
                            'Recevoir',
                            () => push(
                              context,
                              const CompareScreen(inverse: true),
                            ),
                          ),
                          _Tile(
                            Icons.storefront_rounded,
                            'Marchands',
                            () => push(context, const MerchantsScreen()),
                          ),
                          _Tile(
                            Icons.receipt_long_rounded,
                            'Reçu',
                            () => push(context, const ReceiptScreen()),
                          ),
                        ],
                      ),
                      if (monthSaving > 0)
                        InfoBanner(
                          icon: Icons.eco_rounded,
                          title:
                              '≈ ${money(monthSaving, 'EUR')} économisés ce mois-ci',
                          text: 'En choisissant l\'option la moins chère.',
                          onTap: () {
                            followsTab.value = 0;
                            tab.value = 2;
                          },
                        )
                      else
                        InfoBanner(
                          icon: Icons.verified_rounded,
                          title: 'Des prix vérifiés et datés',
                          text: 'Chaque résultat indique sa source et sa date de vérification.',
                          action: 'Comment nous classons les offres',
                          onTap: () => push(context, const MethodologyScreen()),
                        ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          SectionTitle(
                            s.history.isEmpty
                                ? 'Trajets populaires'
                                : 'Vos trajets',
                            action: 'Tout voir',
                            onAction: () {
                              if (s.history.isEmpty) {
                                push(context, const GuidesScreen());
                              } else {
                                followsTab.value = 2;
                                tab.value = 2;
                              }
                            },
                          ),
                          const SizedBox(height: 8),
                          AppCard(
                            padding: EdgeInsets.zero,
                            child: Column(
                              children: [
                                if (s.history.isEmpty)
                                  for (final (f, t)
                                      in s.repo.popularCorridors.take(4))
                                    _TripRow(
                                      from: f,
                                      to: t,
                                      subtitle: f == t
                                          ? 'Envoi national'
                                          : 'Comparer les offres',
                                      onTap: () => push(
                                        context,
                                        CorridorScreen(from: f, to: t),
                                      ),
                                    )
                                else
                                  for (final h in s.history.take(3))
                                    _TripRow(
                                      from: h.req.from,
                                      to: h.req.to,
                                      subtitle:
                                          '${h.bestProvider ?? 'Aucune offre'} · ${shortDay(h.at)}',
                                      value: h.bestReceived == null
                                          ? null
                                          : amount(
                                              h.bestReceived!,
                                              h.receiveCurrency,
                                            ),
                                      onTap: () => push(
                                        context,
                                        ResultsScreen(req: h.req),
                                      ),
                                    ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Hero extends StatelessWidget {
  const _Hero({
    required this.req,
    required this.best,
    required this.from,
    required this.to,
  });
  final SimRequest req;
  final Quote? best;
  final Country from, to;

  @override
  Widget build(BuildContext context) {
    final muted = T.bodyS.copyWith(color: C.onForestMuted);
    return Press(
      onTap: () => push(context, ResultsScreen(req: req)),
      semanticLabel:
          'Votre trajet ${from.name} vers ${to.name}, voir les offres',
      // Carte au format bancaire (1,6:1) : trajet en haut, meilleur montant reçu au centre, envoi et fraîcheur en bas.
      child: AspectRatio(
        aspectRatio: 1.6,
        child: Container(
          padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(R.xl),
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF0E5560), C.forest, Color(0xFF052A30)],
              stops: [0, 0.45, 1],
            ),
            boxShadow: shadowFloat,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'Votre trajet',
                      style: T.bodyStrong.copyWith(color: Colors.white),
                    ),
                  ),
                  Row(
                    children: [
                      Flag(from.code, size: 28, border: Colors.white),
                      const Padding(
                        padding: EdgeInsets.symmetric(horizontal: 6),
                        child: Icon(
                          Icons.arrow_forward_rounded,
                          size: 18,
                          color: Colors.white,
                        ),
                      ),
                      Flag(to.code, size: 28, border: Colors.white),
                    ],
                  ),
                ],
              ),
              const Spacer(),
              Text('Meilleur montant reçu', style: muted),
              const SizedBox(height: 2),
              best == null
                  ? Text(
                      'Aucune offre',
                      style: T.title.copyWith(color: Colors.white),
                    )
                  : BigAmount(
                      best!.received,
                      to.currency,
                      size: 34,
                      color: Colors.white,
                    ),
              const Spacer(),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    child: Text(
                      '${money(req.inverse ? (best?.sent ?? req.amount) : req.amount, from.currency)} envoyés',
                      style: muted.copyWith(fontFeatures: tabular),
                    ),
                  ),
                  if (best != null)
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          best!.provider.name,
                          style: T.caption.copyWith(color: C.onForestMuted),
                        ),
                        Text(
                          ago(best!.verifiedAt),
                          style: T.label.copyWith(color: C.accent),
                        ),
                      ],
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Tile extends StatelessWidget {
  const _Tile(this.icon, this.label, this.onTap);
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Expanded(
    child: Press(
      onTap: onTap,
      semanticLabel: label,
      child: ExcludeSemantics(
        child: Column(
          children: [
            Container(
              width: 68,
              height: 68,
              decoration: BoxDecoration(
                color: C.surface,
                borderRadius: BorderRadius.circular(R.lg),
                border: Border.all(color: C.line),
              ),
              child: Icon(icon, color: C.forest),
            ),
            const SizedBox(height: 8),
            Text(
              label,
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    ),
  );
}

class _TripRow extends StatelessWidget {
  const _TripRow({
    required this.from,
    required this.to,
    required this.subtitle,
    this.value,
    required this.onTap,
  });
  final String from, to, subtitle;
  final String? value;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final title = from == to
        ? '${s.repo.country(from).name} · national'
        : '${s.repo.country(from).name} → ${s.repo.country(to).name}';
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: C.line)),
        ),
        child: Row(
          children: [
            CorridorBadge(from, to),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      color: C.muted,
                    ),
                  ),
                ],
              ),
            ),
            if (value != null)
              Text(
                value!,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  fontFeatures: tabular,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
