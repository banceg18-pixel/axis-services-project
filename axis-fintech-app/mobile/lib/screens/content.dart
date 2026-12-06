import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../data/mock_data.dart' show Article;
import '../engine.dart';
import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'providers.dart';
import 'results.dart';

/// F3-03 — Guides, actualités tarifaires et trajets populaires.
class GuidesScreen extends StatelessWidget {
  const GuidesScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    return Screen(
      top: const TopBar(title: 'Guides et actualités'),
      children: [
        const SectionTitle('Trajets populaires'),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final (f, t) in s.repo.popularCorridors)
              Pill(
                f == t
                    ? '${s.repo.country(f).name} · national'
                    : '${s.repo.country(f).name} → ${s.repo.country(t).name}',
                selected: false,
                onTap: () => push(context, CorridorScreen(from: f, to: t)),
              ),
          ],
        ),
        const SectionTitle('À lire'),
        for (final a in s.repo.articles)
          AppCard(
            onTap: () => push(context, ArticleScreen(a)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Tag(
                  a.kind,
                  bg: a.kind == 'Guide' ? C.mint : C.rel['B']!.$2,
                  fg: a.kind == 'Guide' ? C.forest : C.rel['B']!.$1,
                ),
                const SizedBox(height: 8),
                Text(a.title, style: Theme.of(context).textTheme.titleMedium),
                Text(
                  day(DateTime.now().subtract(Duration(days: a.daysAgo))),
                  style: const TextStyle(fontSize: 12, color: C.muted),
                ),
              ],
            ),
          ),
        RowItem(
          icon: Icons.help_outline_rounded,
          title: 'Questions fréquentes',
          divider: false,
          onTap: () => push(context, const HelpScreen()),
        ),
      ],
    );
  }
}

class ArticleScreen extends StatelessWidget {
  const ArticleScreen(this.a, {super.key});
  final Article a;
  @override
  Widget build(BuildContext context) => Screen(
    top: TopBar(title: a.kind),
    children: [
      Semantics(
        header: true,
        child: Text(a.title, style: T.title.copyWith(height: 1.25)),
      ),
      Text(
        day(DateTime.now().subtract(Duration(days: a.daysAgo))),
        style: const TextStyle(color: C.muted),
      ),
      Text(a.body, style: const TextStyle(fontSize: 16, height: 1.6)),
    ],
  );
}

/// F3-01 — Page corridor : simulateur intégré et meilleures options du moment.
class CorridorScreen extends StatefulWidget {
  const CorridorScreen({super.key, required this.from, required this.to});
  final String from, to;
  @override
  State<CorridorScreen> createState() => _CorridorScreenState();
}

class _CorridorScreenState extends State<CorridorScreen> {
  late final ctrl = TextEditingController(
    text: amount(
      defaultAmount(App.read(context).repo.country(widget.from).currency),
      App.read(context).repo.country(widget.from).currency,
    ),
  );

  @override
  void dispose() {
    ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final f = s.repo.country(widget.from), t = s.repo.country(widget.to);
    final v = parseAmount(ctrl.text) ?? 0;
    final req = SimRequest(from: f.code, to: t.code, amount: v);
    final ranked = v <= 0
        ? <Quote>[]
        : s.repo.engine
              .compare(
                s.repo.products,
                req,
                now: DateTime.now(),
                sentToday: s.sentToday,
              )
              .available;
    final best = Engine.best(ranked);
    final title = f.code == t.code
        ? '${f.name} · national'
        : '${f.name} → ${t.name}';
    return Screen(
      top: TopBar(
        title: title,
        action: RoundIconButton(
          s.isFavCorridor(f.code, t.code)
              ? Icons.star_rounded
              : Icons.star_outline_rounded,
          tooltip: 'Favori',
          onTap: () async {
            if (await requireAccount(context))
              s.toggleFavCorridor(f.code, t.code);
          },
        ),
      ),
      bottom: Btn(
        'Comparer en détail',
        onPressed: v <= 0 ? null : () => push(context, ResultsScreen(req: req)),
      ),
      children: [
        AppCard(
          child: Row(
            children: [
              CorridorBadge(f.code, t.code),
              const SizedBox(width: 12),
              Expanded(
                child: TextField(
                  controller: ctrl,
                  keyboardType: TextInputType.number,
                  inputFormatters: [
                    AmountInput(
                      decimals: s.repo.currencies[f.currency]!.decimals,
                    ),
                  ],
                  onChanged: (_) => setState(() {}),
                  decoration: InputDecoration(
                    labelText: 'Vous envoyez',
                    suffixText: symbol(f.currency),
                  ),
                ),
              ),
            ],
          ),
        ),
        if (best != null)
          InfoBanner(
            icon: Icons.emoji_events_outlined,
            title: 'Aujourd\'hui, ${best.provider.name} est le moins cher',
            text:
                'Votre destinataire reçoit ${money(best.received, best.receiveCurrency)}, coût total ${pct(best.costPct)}.',
          ),
        if (ranked.isEmpty)
          const Text(
            'Aucune option pour ce montant.',
            style: TextStyle(color: C.muted),
          ),
        Loaded(
          skeleton: const SkeletonCards(count: 3),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: 12,
            children: [for (final q in ranked.take(3)) QuoteRow(q, req: req)],
          ),
        ),
        if (ranked.length > 3)
          Text(
            'Et ${ranked.length - 3} autre(s) option(s).',
            style: const TextStyle(color: C.muted),
          ),
      ],
    );
  }
}

/// F15 — Centre d'aide, FAQ et contact.
class HelpScreen extends StatefulWidget {
  const HelpScreen({super.key});
  @override
  State<HelpScreen> createState() => _HelpScreenState();
}

class _HelpScreenState extends State<HelpScreen> {
  String q = '';
  final msg = TextEditingController();

  @override
  void dispose() {
    msg.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final faq = s.repo.faq
        .where((e) => '${e.$1} ${e.$2}'.toLowerCase().contains(q.toLowerCase()))
        .toList();
    return Screen(
      top: const TopBar(title: 'Aide'),
      children: [
        TextField(
          onChanged: (v) => setState(() => q = v),
          decoration: const InputDecoration(
            prefixIcon: Icon(Icons.search_rounded),
            hintText: 'Rechercher dans l\'aide',
          ),
        ),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              for (final (question, answer) in faq)
                ExpansionTile(
                  title: Text(
                    question,
                    style: const TextStyle(
                      fontWeight: FontWeight.w600,
                      fontSize: 15,
                    ),
                  ),
                  shape: const Border(),
                  childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  expandedAlignment: Alignment.centerLeft,
                  children: [
                    Text(
                      answer,
                      style: const TextStyle(color: C.muted, height: 1.45),
                    ),
                  ],
                ),
              if (faq.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(16),
                  child: Text(
                    'Aucune réponse trouvée.',
                    style: TextStyle(color: C.muted),
                  ),
                ),
            ],
          ),
        ),
        const SectionTitle('Nous contacter'),
        const Text(
          'Réponse sous 48 heures ouvrées.',
          style: TextStyle(color: C.muted),
        ),
        TextField(
          controller: msg,
          maxLines: 4,
          decoration: const InputDecoration(
            labelText: 'Votre message',
            alignLabelWithHint: true,
          ),
        ),
        Btn(
          'Envoyer',
          onPressed: () async {
            if (msg.text.trim().isEmpty) return;
            await s.repo.submit();
            msg.clear();
            if (context.mounted)
              toast(
                context,
                'Message envoyé. Nous vous répondons sous 48 h ouvrées.',
              );
          },
        ),
        Btn(
          'Écrire sur WhatsApp',
          style: BtnStyle.outline,
          icon: Icons.chat_outlined,
          onPressed: () {
            // shortcut: numéro WhatsApp Business à définir ; ouvre WhatsApp sans destinataire.
            launchUrl(
              Uri.parse(
                'https://wa.me/?text=${Uri.encodeComponent('Bonjour, j\'ai une question sur le comparateur.')}',
              ),
              mode: LaunchMode.externalApplication,
            );
          },
        ),
      ],
    );
  }
}

class _TextPage extends StatelessWidget {
  const _TextPage(this.title, this.sections);
  final String title;
  final List<(String, String)> sections;
  @override
  Widget build(BuildContext context) => Screen(
    top: TopBar(title: title),
    children: [
      for (final (h, body) in sections)
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (h.isNotEmpty)
              Semantics(
                header: true,
                child: Text(h, style: Theme.of(context).textTheme.titleMedium),
              ),
            const SizedBox(height: 4),
            Text(body, style: const TextStyle(fontSize: 15, height: 1.55)),
          ],
        ),
    ],
  );
}

/// F16-01 — Comment nous classons les offres.
class MethodologyScreen extends StatelessWidget {
  const MethodologyScreen({super.key});
  @override
  Widget build(BuildContext context) => const _TextPage('Notre méthode', [
    (
      'Le coût total, pas seulement les frais',
      'Pour chaque option, nous calculons le coût total : frais d\'envoi, taxes, marge sur le taux de change et, si vous le demandez, frais de retrait. Coût total = montant débité − valeur reçue au taux de marché.',
    ),
    (
      'Le classement',
      'Les options sont classées par coût total en pourcentage, du moins cher au plus cher. Cela revient à classer par montant reçu à dépense égale. En cas d\'égalité : la fiabilité du prix, puis la rapidité.',
    ),
    (
      'Aucun critère commercial',
      'Une rémunération ne change jamais la place d\'une offre. Les offres mises en avant sont affichées hors de la liste et étiquetées.',
    ),
    (
      'Des prix vérifiés et datés',
      'A : vérifié en direct (moins de 60 min). B : vérifié il y a 7 jours au plus. C : entre 8 et 30 jours. D : estimation à confirmer, jamais présentée comme meilleure offre.',
    ),
    (
      'Promotions',
      'Les promotions sont calculées à part et affichées avec leurs conditions, sans être mélangées au tarif standard.',
    ),
  ]);
}

/// F16-02 — Comment nous gagnons de l'argent.
class RevenueScreen extends StatelessWidget {
  const RevenueScreen({super.key});
  @override
  Widget build(BuildContext context) => const _TextPage('Notre modèle', [
    (
      '',
      'L\'application est gratuite pour les particuliers. Elle ne détient, ne reçoit et ne transfère aucun fonds.',
    ),
    (
      'Affiliation',
      'Certains prestataires nous versent une commission quand un nouveau client fait un transfert après être passé par nous. Ces liens sont signalés « Affiliation » à côté du résultat.',
    ),
    (
      'Offres mises en avant',
      'Des emplacements payants, toujours hors du classement et étiquetés.',
    ),
    (
      'Services professionnels',
      'Abonnement pour les commerçants, accès aux données pour les fintech, ONG, institutions et médias, statistiques de marché pour les prestataires. Aucun ne permet d\'influencer le classement.',
    ),
  ]);
}

/// F16-04 — Historique public des changements de tarifs.
class TariffHistoryScreen extends StatelessWidget {
  const TariffHistoryScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final items = [
      for (final p in s.repo.providers.values)
        for (final h in p.history) (p, h),
    ]..sort((a, b) => a.$2.daysAgo.compareTo(b.$2.daysAgo));
    return Screen(
      top: const TopBar(title: 'Historique des tarifs'),
      children: [
        for (final (p, h) in items)
          AppCard(
            onTap: () => push(context, ProviderScreen(id: p.id)),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Logo(p, square: true, size: 40),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${p.name} · ${day(DateTime.now().subtract(Duration(days: h.daysAgo)))}',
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
    );
  }
}

class LegalScreen extends StatelessWidget {
  const LegalScreen({super.key});
  @override
  Widget build(BuildContext context) =>
      const _TextPage('Informations légales', [
        (
          'À rédiger avant le lancement',
          'Conditions générales d\'utilisation, politique de confidentialité, politique de cookies, mentions légales, licence de l\'API et charte de modération (cahier des charges, 10.6). Ces textes doivent être validés par des juristes dans chaque pays concerné.',
        ),
        (
          'Ce que l\'application ne fait pas',
          'Elle ne détient, ne reçoit et ne transfère aucun fonds. Elle ne demande jamais de code PIN, de mot de passe, de numéro de carte ou de compte. Elle ne donne pas de conseil financier personnalisé.',
        ),
      ]);
}

class ModerationCharterScreen extends StatelessWidget {
  const ModerationCharterScreen({super.key});
  @override
  Widget build(BuildContext context) => const _TextPage('Charte des avis', [
    (
      'Des avis vérifiés',
      'Seuls les avis liés à une opération justifiée par un reçu comptent dans la note.',
    ),
    (
      'Ce qui est refusé',
      'Propos injurieux, données personnelles, publicité, avis sans rapport avec l\'opération.',
    ),
    (
      'Droit de réponse',
      'Chaque prestataire peut répondre publiquement sous un avis.',
    ),
  ]);
}
