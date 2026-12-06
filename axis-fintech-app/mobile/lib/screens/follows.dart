import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../format.dart';
import '../main.dart' show followsTab;
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'auth.dart';
import 'providers.dart';
import 'results.dart';
import 'content.dart';

/// Suivis : alertes (F5), favoris et historique (F9-03), économies estimées (F5-04). Maquette « Suivis ».
class FollowsScreen extends StatelessWidget {
  const FollowsScreen({super.key});

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: followsTab,
    builder: (context, i, _) {
      final s = App.of(context);
      return SafeArea(
        bottom: false,
        child: Column(
          children: [
            const TopBar(title: 'Suivis'),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 4, 20, 8),
              child: PillTabs(
                labels: const ['Alertes', 'Favoris', 'Historique'],
                index: i,
                onChanged: (v) => followsTab.value = v,
              ),
            ),
            Expanded(
              child: ListView(
                key: ValueKey(i),
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                children: [
                  Stagger(
                    gap: 16,
                    children: switch (i) {
                      0 => _alerts(context, s),
                      1 => _favorites(context, s),
                      _ => _history(context, s),
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    },
  );

  List<Widget> _alerts(BuildContext context, AppState s) => [
    const _SavingsCard(),
    SectionTitle(
      'Vos alertes',
      action: s.user == null ? null : 'Nouvelle',
      onAction: () =>
          showAlertSheet(context, from: s.residence, to: s.destination),
    ),
    if (s.user == null)
      EmptyState(
        icon: Icons.notifications_active_outlined,
        title: 'Soyez prévenu au bon moment',
        text: 'Changement de tarif, montant reçu qui dépasse votre seuil, nouvelle meilleure offre : créez un compte pour recevoir des alertes.',
        action: 'Se connecter',
        onAction: () => push(
          context,
          const AuthScreen(
            reason: 'Créez des alertes et retrouvez vos favoris.',
          ),
        ),
      )
    else if (s.alerts.isEmpty)
      EmptyState(
        icon: Icons.track_changes_rounded,
        title: 'Aucune alerte',
        text: 'Créez-en une depuis un résultat, une fiche prestataire ou ici.',
        action: 'Créer une alerte',
        onAction: () =>
            showAlertSheet(context, from: s.residence, to: s.destination),
      )
    else
      AppCard(
        padding: EdgeInsets.zero,
        child: Column(
          children: [
            for (final a in s.alerts)
              RowItem(
                icon: switch (a.kind) {
                  AlertKind.tariff => Icons.price_change_outlined,
                  AlertKind.threshold => Icons.trending_up_rounded,
                  AlertKind.best => Icons.emoji_events_outlined,
                },
                title: a.title,
                subtitle:
                    '${a.kind.label} · ${[if (a.push) 'Push', if (a.email) 'E-mail'].join(' et ')}',
                divider: a != s.alerts.last,
                onTap: () => showAlertSheet(context, existing: a),
                trailing: Switch(
                  value: a.active,
                  onChanged: (v) => s.update(() => a.active = v),
                ),
              ),
          ],
        ),
      ),
    if (s.user != null)
      RowItem(
        icon: Icons.tune_rounded,
        title: 'Canaux et fréquence',
        subtitle:
            '${[if (s.notifPush) 'Push', if (s.notifEmail) 'E-mail'].join(', ')} · ${s.notifFrequency.toLowerCase()}',
        divider: false,
        onTap: () => push(context, const NotificationSettingsScreen()),
      ),
  ];

  List<Widget> _favorites(BuildContext context, AppState s) {
    if (s.user == null ||
        (s.favCorridors.isEmpty && s.followedProviders.isEmpty)) {
      return [
        EmptyState(
          icon: Icons.star_outline_rounded,
          title: 'Pas encore de favoris',
          text: 'Ajoutez un trajet depuis ses résultats, ou suivez un prestataire depuis sa fiche.',
          action: s.user == null ? 'Se connecter' : null,
          onAction: s.user == null
              ? () => push(
                  context,
                  const AuthScreen(
                    reason: 'Retrouvez vos trajets et prestataires favoris.',
                  ),
                )
              : null,
        ),
      ];
    }
    return [
      if (s.favCorridors.isNotEmpty) ...[
        const SectionTitle('Trajets'),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              for (final k in s.favCorridors)
                Builder(
                  builder: (context) {
                    final [f, t] = k.split('-');
                    return RowItem(
                      title: f == t
                          ? '${s.repo.country(f).name} · national'
                          : '${s.repo.country(f).name} → ${s.repo.country(t).name}',
                      subtitle: 'Voir les meilleures offres du moment',
                      onTap: () =>
                          push(context, CorridorScreen(from: f, to: t)),
                      trailing: IconButton(
                        tooltip: 'Retirer des favoris',
                        icon: const Icon(Icons.star_rounded, color: C.forest),
                        onPressed: () => s.toggleFavCorridor(f, t),
                      ),
                    );
                  },
                ),
            ],
          ),
        ),
      ],
      if (s.followedProviders.isNotEmpty) ...[
        const SectionTitle('Prestataires suivis'),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              for (final id in s.followedProviders)
                RowItem(
                  title: s.repo.providers[id]!.name,
                  subtitle: 'Alerte à chaque changement de tarif',
                  onTap: () => push(context, ProviderScreen(id: id)),
                  trailing: IconButton(
                    tooltip: 'Ne plus suivre',
                    icon: const Icon(
                      Icons.notifications_active_rounded,
                      color: C.forest,
                    ),
                    onPressed: () => s.toggleFollow(id),
                  ),
                ),
            ],
          ),
        ),
      ],
    ];
  }

  List<Widget> _history(BuildContext context, AppState s) {
    if (s.history.isEmpty) {
      return [
        const EmptyState(
          icon: Icons.history_rounded,
          title: 'Aucune simulation',
          text: 'Vos dernières comparaisons sont gardées sur cet appareil.',
        ),
      ];
    }
    return [
      AppCard(
        padding: EdgeInsets.zero,
        child: Column(
          children: [
            for (final h in s.history)
              RowItem(
                title: h.req.from == h.req.to
                    ? '${s.repo.country(h.req.from).name} · national'
                    : '${s.repo.country(h.req.from).name} → ${s.repo.country(h.req.to).name}',
                subtitle:
                    '${money(h.req.amount, s.repo.country(h.req.inverse ? h.req.to : h.req.from).currency)}${h.req.inverse ? ' à recevoir' : ''} · ${shortDay(h.at)}'
                    '${h.bestProvider == null ? '' : ' · ${h.bestProvider}'}',
                onTap: () => push(context, ResultsScreen(req: h.req)),
              ),
          ],
        ),
      ),
      Btn(
        'Effacer l\'historique',
        style: BtnStyle.ghost,
        onPressed: () => s.update(() => s.history.clear()),
      ),
    ];
  }
}

class _SavingsCard extends StatelessWidget {
  const _SavingsCard();
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final now = DateTime.now();
    final months = [
      for (var k = 5; k >= 0; k--) DateTime(now.year, now.month - k),
    ];
    final values = [for (final m in months) s.savingsIn(m)];
    final max = values.fold(0.0, (a, b) => a > b ? a : b);
    final cur = values.last, prev = values[4];
    return AppCard(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Économies estimées · ${DateFormat('MMMM', 'fr').format(now)}',
            style: const TextStyle(color: C.muted, fontWeight: FontWeight.w500),
          ),
          const SizedBox(height: 4),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              BigAmount(cur, 'EUR'),
              const Spacer(),
              if (prev > 0)
                Tag(
                  '${cur >= prev ? '+' : '−'}${pct(((cur - prev) / prev).abs(), decimals: 0)}',
                  icon: cur >= prev
                      ? Icons.trending_up_rounded
                      : Icons.trending_down_rounded,
                  bg: C.mint,
                ),
            ],
          ),
          const SizedBox(height: 16),
          Semantics(
            label:
                'Économies des six derniers mois : ${[for (var k = 0; k < 6; k++) '${DateFormat('MMMM', 'fr').format(months[k])} ${money(values[k], 'EUR')}'].join(', ')}',
            child: ExcludeSemantics(
              child: SizedBox(
                height: 110,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    for (var k = 0; k < 6; k++)
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 5),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              TweenAnimationBuilder<double>(
                                tween: Tween(
                                  begin: 0,
                                  end: max == 0
                                      ? 0.04
                                      : (values[k] / max).clamp(0.04, 1),
                                ),
                                duration: const Duration(milliseconds: 800),
                                curve: motionCurve,
                                builder: (_, v, _) => Container(
                                  height: 80 * v,
                                  decoration: BoxDecoration(
                                    color: k == 5 ? C.forest : C.sage,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                DateFormat('MMM', 'fr').format(months[k]),
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: C.muted,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Écart avec le coût moyen des options comparées.',
            style: TextStyle(fontSize: 12, color: C.muted),
          ),
        ],
      ),
    );
  }
}

/// Création ou modification d'une alerte (F5-01 à F5-03, F5-05).
void showAlertSheet(
  BuildContext context, {
  String? from,
  String? to,
  double? current,
  String? providerId,
  AlertItem? existing,
}) {
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    builder: (_) => _AlertSheet(
      from: from,
      to: to,
      current: current,
      providerId: providerId,
      existing: existing,
    ),
  );
}

class _AlertSheet extends StatefulWidget {
  const _AlertSheet({
    this.from,
    this.to,
    this.current,
    this.providerId,
    this.existing,
  });
  final String? from, to, providerId;
  final double? current;
  final AlertItem? existing;
  @override
  State<_AlertSheet> createState() => _AlertSheetState();
}

class _AlertSheetState extends State<_AlertSheet> {
  late AlertKind kind =
      widget.existing?.kind ??
      (widget.current != null
          ? AlertKind.threshold
          : (widget.providerId != null ? AlertKind.tariff : AlertKind.best));
  late String from = widget.existing?.from ?? widget.from ?? 'FR';
  late String to = widget.existing?.to ?? widget.to ?? 'ML';
  late String? providerId = widget.existing?.providerId ?? widget.providerId;
  late final threshold = TextEditingController(
    text: widget.existing?.threshold != null
        ? num0(widget.existing!.threshold!)
        : (widget.current == null
              ? ''
              : num0((widget.current! * 1.01 / 100).ceil() * 100.0)),
  );
  late bool push = widget.existing?.push ?? true,
      email = widget.existing?.email ?? false;

  @override
  void dispose() {
    threshold.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final cur = s.repo.country(to).currency;
    final corridor = from == to
        ? '${s.repo.country(from).name} · national'
        : '${s.repo.country(from).name} → ${s.repo.country(to).name}';
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        0,
        20,
        20 + MediaQuery.of(context).viewInsets.bottom,
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              widget.existing == null
                  ? 'Nouvelle alerte'
                  : 'Modifier l\'alerte',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final k in AlertKind.values)
                  Pill(
                    k.label,
                    selected: kind == k,
                    onTap: () => setState(() => kind = k),
                  ),
              ],
            ),
            const SizedBox(height: 16),
            if (kind == AlertKind.tariff)
              DropdownButtonFormField<String>(
                initialValue: providerId,
                decoration: const InputDecoration(labelText: 'Prestataire'),
                items: [
                  for (final p in s.repo.providers.values)
                    DropdownMenuItem(value: p.id, child: Text(p.name)),
                ],
                onChanged: (v) => setState(() => providerId = v),
              )
            else ...[
              AppCard(
                color: C.bg,
                onTap: () async {
                  final f = await pickCountry(context, title: 'Pays de départ');
                  if (f == null || !context.mounted) return;
                  final t = await pickCountry(
                    context,
                    title: 'Pays d\'arrivée',
                  );
                  if (t != null) {
                    setState(() {
                      from = f;
                      to = t;
                    });
                  }
                },
                child: Row(
                  children: [
                    CorridorBadge(from, to),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        corridor,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                    ),
                    const Icon(Icons.edit_outlined, color: C.muted),
                  ],
                ),
              ),
              if (kind == AlertKind.threshold) ...[
                const SizedBox(height: 12),
                TextField(
                  controller: threshold,
                  keyboardType: TextInputType.number,
                  inputFormatters: const [AmountInput()],
                  decoration: InputDecoration(
                    labelText: 'M\'avertir si le montant reçu dépasse',
                    suffixText: symbol(cur),
                    helperText: widget.current == null
                        ? null
                        : 'Actuellement ${money(widget.current!, cur)}',
                  ),
                ),
              ],
            ],
            const SizedBox(height: 12),
            SwitchRow(
              title: 'Notification push',
              value: push,
              onChanged: (v) => setState(() => push = v),
            ),
            SwitchRow(
              title: 'E-mail',
              value: email,
              onChanged: (v) => setState(() => email = v),
            ),
            const SizedBox(height: 12),
            Btn(
              widget.existing == null ? 'Créer l\'alerte' : 'Enregistrer',
              onPressed:
                  (!push && !email) ||
                      (kind == AlertKind.tariff && providerId == null)
                  ? null
                  : () => _save(s, cur),
            ),
            if (widget.existing != null)
              Btn(
                'Supprimer l\'alerte',
                style: BtnStyle.ghost,
                onPressed: () {
                  s.update(() => s.alerts.remove(widget.existing));
                  Navigator.pop(context);
                },
              ),
          ],
        ),
      ),
    );
  }

  void _save(AppState s, String cur) {
    final t = parseAmount(threshold.text);
    if (kind == AlertKind.threshold && (t == null || t <= 0))
      return toast(context, 'Indiquez un montant.');
    final corridor = from == to
        ? s.repo.country(from).name
        : '${s.repo.country(from).name} → ${s.repo.country(to).name}';
    final title = switch (kind) {
      AlertKind.tariff => 'Tarifs de ${s.repo.providers[providerId]!.name}',
      AlertKind.threshold => '$corridor · reçu ≥ ${money(t!, cur)}',
      AlertKind.best => '$corridor · meilleure offre',
    };
    final a = AlertItem(
      id:
          widget.existing?.id ??
          DateTime.now().microsecondsSinceEpoch.toString(),
      kind: kind,
      title: title,
      from: kind == AlertKind.tariff ? null : from,
      to: kind == AlertKind.tariff ? null : to,
      providerId: kind == AlertKind.tariff ? providerId : null,
      threshold: kind == AlertKind.threshold ? t : null,
      push: push,
      email: email,
    );
    s.update(() {
      final i = s.alerts.indexWhere((x) => x.id == a.id);
      i < 0 ? s.alerts.insert(0, a) : s.alerts[i] = a;
      if (kind == AlertKind.tariff) s.followedProviders.add(providerId!);
      if (kind == AlertKind.best) s.favCorridors.add('$from-$to');
    });
    Navigator.pop(context);
    toast(context, 'Alerte enregistrée.');
  }
}

/// F5-05 — Canaux et fréquence des notifications.
class NotificationSettingsScreen extends StatelessWidget {
  const NotificationSettingsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    return Screen(
      top: const TopBar(title: 'Notifications'),
      children: [
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              SwitchRow(
                title: 'Notifications push',
                subtitle: 'Sur ce téléphone',
                value: s.notifPush,
                onChanged: (v) => s.update(() => s.notifPush = v),
              ),
              const Divider(),
              SwitchRow(
                title: 'E-mail',
                subtitle: s.user?.contact,
                value: s.notifEmail,
                onChanged: (v) => s.update(() => s.notifEmail = v),
              ),
            ],
          ),
        ),
        const SectionTitle('Fréquence'),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final f in [
              'Immédiate',
              'Résumé quotidien',
              'Résumé hebdomadaire',
            ])
              Pill(
                f,
                selected: s.notifFrequency == f,
                onTap: () => s.update(() => s.notifFrequency = f),
              ),
          ],
        ),
        const Text(
          'Le récapitulatif mensuel des économies est envoyé le 1er de chaque mois.',
          style: TextStyle(color: C.muted, fontSize: 13),
        ),
      ],
    );
  }
}
