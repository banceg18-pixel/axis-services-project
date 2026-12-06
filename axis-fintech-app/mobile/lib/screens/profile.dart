import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'auth.dart';
import 'content.dart';
import 'follows.dart';
import 'merchants.dart';
import 'receipt.dart';

/// Profil et réglages (F9-02 à F9-04, F14, F15, F16). Maquette « Profil ».
class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final u = s.user;
    final langs = {'fr': 'Français', 'en': 'English', 'pt': 'Português'};

    Widget group(List<Widget> rows) => AppCard(
      padding: EdgeInsets.zero,
      child: Column(children: rows),
    );

    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          const TopBar(title: 'Profil'),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
              children: [
                Stagger(
                  gap: 16,
                  children: [
                    if (u == null)
                      AppCard(
                        color: C.forest,
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Comparer reste gratuit et sans compte.',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 17,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Un compte sert aux alertes, aux favoris, aux avis et au partage de reçus.',
                              style: TextStyle(color: C.onForestMuted),
                            ),
                            const SizedBox(height: 14),
                            Btn(
                              'Se connecter',
                              style: BtnStyle.white,
                              height: 48,
                              expand: false,
                              onPressed: () => push(
                                context,
                                const AuthScreen(
                                  reason: 'Créez des alertes et retrouvez vos favoris.',
                                ),
                              ),
                            ),
                          ],
                        ),
                      )
                    else
                      AppCard(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          children: [
                            Row(
                              children: [
                                Initials(
                                  u.name
                                      .split(' ')
                                      .map((w) => w.isEmpty ? '' : w[0])
                                      .take(2)
                                      .join()
                                      .toUpperCase(),
                                  size: 56,
                                  bg: C.forest,
                                  fg: C.lime,
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        u.name,
                                        style: Theme.of(context)
                                            .textTheme
                                            .titleMedium,
                                      ),
                                      Text(
                                        '${_mask(u.contact)} · ${s.repo.country(s.residence).name}',
                                        style: const TextStyle(
                                          color: C.muted,
                                          fontSize: 13,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                _Stat(
                                  'Économisé',
                                  '≈ ${money(s.totalSavings, 'EUR')}',
                                ),
                                const SizedBox(width: 12),
                                _Stat('Comparaisons', '${s.history.length}'),
                                const SizedBox(width: 12),
                                _Stat('Points', '${s.points}'),
                              ],
                            ),
                          ],
                        ),
                      ),
                    group([
                      RowItem(
                        icon: Icons.translate_rounded,
                        title: 'Langue',
                        subtitle: langs[s.lang],
                        onTap: () => _pickLang(context, s, langs),
                      ),
                      RowItem(
                        icon: Icons.public_rounded,
                        title: 'Pays et devise',
                        subtitle:
                            '${s.repo.country(s.residence).name} · ${s.repo.country(s.residence).currency}',
                        onTap: () async {
                          final c = await pickCountry(
                            context,
                            title: 'Je vis en',
                          );
                          if (c != null) s.update(() => s.residence = c);
                        },
                      ),
                      RowItem(
                        icon: Icons.sim_card_outlined,
                        title: 'Mes opérateurs',
                        subtitle: s.networks.isEmpty
                            ? 'Aucun'
                            : s.networks
                                  .map((n) => s.repo.providers[n]!.name)
                                  .join(', '),
                        onTap: () => push(context, const NetworksScreen()),
                      ),
                      RowItem(
                        icon: Icons.notifications_none_rounded,
                        title: 'Notifications',
                        onTap: () =>
                            push(context, const NotificationSettingsScreen()),
                      ),
                      SwitchRow(
                        title: 'Économie de données',
                        subtitle: 'Pas d\'images, requêtes compressées',
                        value: s.dataSaver,
                        onChanged: (v) => s.update(() => s.dataSaver = v),
                      ),
                    ]),
                    group([
                      RowItem(
                        icon: Icons.receipt_long_outlined,
                        title: 'Partager un reçu',
                        subtitle: 'Aidez à vérifier les prix',
                        onTap: () => push(context, const ReceiptScreen()),
                      ),
                      RowItem(
                        icon: Icons.workspace_premium_outlined,
                        title: 'Mes contributions',
                        subtitle:
                            '${s.contributions.length} envoi(s) · ${s.points} points',
                        onTap: () => push(context, const ContributionsScreen()),
                      ),
                      RowItem(
                        icon: Icons.storefront_outlined,
                        title: 'Comparateur marchands',
                        subtitle: 'Frais d\'encaissement pour votre commerce',
                        divider: false,
                        onTap: () => push(context, const MerchantsScreen()),
                      ),
                    ]),
                    group([
                      RowItem(
                        icon: Icons.menu_book_outlined,
                        title: 'Guides et actualités',
                        onTap: () => push(context, const GuidesScreen()),
                      ),
                      RowItem(
                        icon: Icons.help_outline_rounded,
                        title: 'Aide et contact',
                        onTap: () => push(context, const HelpScreen()),
                      ),
                      RowItem(
                        icon: Icons.leaderboard_outlined,
                        title: 'Comment nous classons les offres',
                        onTap: () => push(context, const MethodologyScreen()),
                      ),
                      RowItem(
                        icon: Icons.payments_outlined,
                        title: 'Comment nous gagnons de l\'argent',
                        onTap: () => push(context, const RevenueScreen()),
                      ),
                      RowItem(
                        icon: Icons.history_edu_outlined,
                        title: 'Historique des tarifs',
                        divider: false,
                        onTap: () => push(context, const TariffHistoryScreen()),
                      ),
                    ]),
                    group([
                      RowItem(
                        icon: Icons.shield_outlined,
                        title: 'Mes données et confidentialité',
                        onTap: () => push(context, const PrivacyScreen()),
                      ),
                      RowItem(
                        icon: Icons.gavel_outlined,
                        title: 'Mentions légales et conditions',
                        divider: false,
                        onTap: () => push(context, const LegalScreen()),
                      ),
                    ]),
                    group([
                      SwitchRow(
                        title: 'Démo : simuler l\'absence de réseau',
                        subtitle: 'Affiche les derniers prix connus (mode hors ligne)',
                        value: s.offline,
                        onChanged: (v) => s.offline = v,
                      ),
                    ]),
                    if (u != null)
                      Btn(
                        'Se déconnecter',
                        style: BtnStyle.ghost,
                        onPressed: s.signOut,
                      ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  static String _mask(String c) {
    if (c.contains('@') || c.startsWith('Compte')) return c;
    final d = c.split(' ');
    return d.length < 2
        ? c
        : '${d.first} •• ${d.last.length > 2 ? d.last.substring(d.last.length - 2) : d.last}';
  }

  void _pickLang(BuildContext context, AppState s, Map<String, String> langs) =>
      showModalBottomSheet(
        context: context,
        builder: (ctx) => SafeArea(
          child: RadioGroup<String>(
            groupValue: s.lang,
            onChanged: (v) {
              s.update(() => s.lang = v!);
              Navigator.pop(ctx);
            },
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('Langue', style: Theme.of(ctx).textTheme.titleMedium),
                for (final e in langs.entries)
                  RadioListTile<String>(
                    value: e.key,
                    title: Text(e.value),
                    activeColor: C.forest,
                  ),
                const Padding(
                  padding: EdgeInsets.fromLTRB(20, 0, 20, 12),
                  child: Text(
                    'Version de démonstration : les textes anglais et portugais arrivent bientôt.',
                    style: TextStyle(fontSize: 12, color: C.muted),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}

class _Stat extends StatelessWidget {
  const _Stat(this.label, this.value);
  final String label, value;
  @override
  Widget build(BuildContext context) => Expanded(
    child: Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: C.bg,
        borderRadius: BorderRadius.circular(R.md),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: C.muted,
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w700,
              fontFeatures: tabular,
            ),
          ),
        ],
      ),
    ),
  );
}

class NetworksScreen extends StatelessWidget {
  const NetworksScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final nets = s.repo.providers.values
        .where((p) => p.type == ProviderType.mobileMoney)
        .toList();
    return Screen(
      top: const TopBar(title: 'Mes opérateurs'),
      children: [
        const Text(
          'Présélectionnés dans le simulateur.',
          style: TextStyle(color: C.muted),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final n in nets)
              Pill(
                n.name,
                leading: Logo(n, size: 24),
                selected: s.networks.contains(n.id),
                icon: s.networks.contains(n.id) ? Icons.check_rounded : null,
                onTap: () => s.update(
                  () => s.networks.contains(n.id)
                      ? s.networks.remove(n.id)
                      : s.networks.add(n.id),
                ),
              ),
          ],
        ),
      ],
    );
  }
}

/// F9-04 — Consentements, export et suppression en libre-service.
class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    return Screen(
      top: const TopBar(title: 'Mes données'),
      children: [
        const InfoBanner(
          icon: Icons.lock_outline_rounded,
          title: 'Ce que nous gardons',
          text: 'Vos préférences, simulations, favoris et alertes. Jamais de code PIN, de mot de passe, ni de numéro de carte ou de compte. Les reçus sont lus sur votre téléphone et masqués avant envoi.',
        ),
        const SectionTitle('Consentements'),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              SwitchRow(
                title: 'E-mails d\'actualités et récapitulatif',
                value: s.consents['marketing'] ?? false,
                onChanged: (v) => s.update(
                  () => s.consents = {...s.consents, 'marketing': v},
                ),
              ),
              const Divider(),
              SwitchRow(
                title: 'Mesure d\'audience anonyme',
                subtitle: 'Pour améliorer l\'application',
                value: s.consents['analytics'] ?? false,
                onChanged: (v) => s.update(
                  () => s.consents = {...s.consents, 'analytics': v},
                ),
              ),
            ],
          ),
        ),
        Btn(
          'Exporter mes données',
          style: BtnStyle.outline,
          icon: Icons.download_rounded,
          onPressed: () {
            SharePlus.instance.share(
              ShareParams(
                text: const JsonEncoder.withIndent('  ').convert(s.toJson()),
                subject: 'Mes données',
              ),
            );
          },
        ),
        Btn(
          'Supprimer mon compte et mes données',
          style: BtnStyle.danger,
          icon: Icons.delete_outline_rounded,
          onPressed: () async {
            final ok = await showDialog<bool>(
              context: context,
              builder: (ctx) => AlertDialog(
                title: const Text('Tout supprimer ?'),
                content: const Text(
                  'Compte, favoris, alertes, historique et contributions seront effacés. Cette action est définitive.',
                ),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(ctx, false),
                    child: const Text('Annuler'),
                  ),
                  TextButton(
                    onPressed: () => Navigator.pop(ctx, true),
                    style: TextButton.styleFrom(foregroundColor: C.danger),
                    child: const Text('Supprimer'),
                  ),
                ],
              ),
            );
            if (ok == true) {
              await s.deleteEverything();
              if (context.mounted) {
                Navigator.pop(context);
                toast(context, 'Vos données ont été supprimées.');
              }
            }
          },
        ),
      ],
    );
  }
}
