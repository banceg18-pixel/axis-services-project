import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'content.dart';
import 'follows.dart';
import 'providers.dart';

/// F1.d — Détail du calcul (maquette « Détail »).
class DetailScreen extends StatefulWidget {
  const DetailScreen({super.key, required this.quote, required this.req});
  final Quote quote;
  final SimRequest req;
  @override
  State<DetailScreen> createState() => _DetailScreenState();
}

class _DetailScreenState extends State<DetailScreen> {
  bool full = false;

  @override
  Widget build(BuildContext context) {
    final q = widget.quote;
    final sc = q.sendCurrency, rc = q.receiveCurrency;
    final src =
        '${q.product.source} · ${relLabels[q.reliability]!.toLowerCase()} ${ago(q.verifiedAt)}';
    final tier = q.product.tiers.where((t) => t.contains(q.sent)).firstOrNull;
    final lines = <CalcLine>[
      CalcLine('Vous envoyez', money(q.sent, sc)),
      CalcLine(
        'Frais d\'envoi',
        money(q.fee, sc),
        detail: tier == null
            ? null
            : 'Palier ${amount(tier.min, sc)} – ${tier.max.isInfinite ? '…' : amount(tier.max, sc)} : '
                  '${tier.fixed > 0 ? '${money(tier.fixed, sc)} + ' : ''}${pct(tier.pct)}'
                  '${q.product.feeMode == FeeMode.deducted ? ' · déduits du montant' : ' · ajoutés au montant'}',
      ),
      if (q.piSpiFee > 0)
        CalcLine(
          'Frais PI-SPI',
          money(q.piSpiFee, sc),
          detail:
              '${pct(q.product.piSpiRate, decimals: 1)} ${q.product.piSpiWhole ? 'sur tout le montant' : 'au-delà de 8 000 FCFA envoyés aujourd\'hui'} · communiqué BCEAO du 2/10/2026',
        ),
      if (q.taxes > 0)
        CalcLine(
          'Taxes',
          money(q.taxes, sc),
          detail: q.product.taxes.map((t) => t.label).join(', '),
        ),
      if (sc != rc)
        CalcLine(
          'Marge de change',
          '−${money(q.fxMargin, sc)}',
          detail:
              'Taux ${num0(q.appliedRate, decimals: 2)} · marché ${num0(q.marketRate, decimals: 3)} (taux de référence de démonstration)',
        ),
      if (widget.req.includeWithdrawal)
        CalcLine(
          'Frais de retrait',
          money(q.withdrawal, rc),
          detail: 'Retrait chez un agent, grille de l\'opérateur',
        ),
      CalcLine('Montant débité', money(q.debited, sc), emphasis: true),
      CalcLine('Montant reçu', money(q.received, rc), emphasis: true),
      CalcLine(
        'Coût total',
        '${money(q.cost, sc)} · ${pct(q.costPct)}',
        emphasis: true,
        detail: 'Montant débité − montant reçu au taux de marché',
      ),
    ];
    final shown = full
        ? lines
        : lines.where((l) => !l.emphasis || l.label == 'Coût total').toList();

    return Screen(
      top: TopBar(
        title: q.provider.name,
        action: RoundIconButton(
          Icons.notifications_active_outlined,
          tooltip: 'Créer une alerte',
          onTap: _alert,
        ),
      ),
      bottom: Btn(
        'Continuer chez ${q.provider.name}',
        icon: Icons.open_in_new_rounded,
        onPressed: () => showRedirectSheet(context, q),
      ),
      children: [
        AppCard(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              Logo(
                q.provider,
                square: true,
                size: 56,
                bg: C.mint,
                fg: C.forest,
              ),
              const SizedBox(height: 12),
              Text(
                widget.req.includeWithdrawal
                    ? 'Après retrait, il garde'
                    : 'Votre destinataire reçoit',
                style: const TextStyle(
                  color: C.muted,
                  fontWeight: FontWeight.w500,
                ),
              ),
              BigAmount(q.received, rc),
              const SizedBox(height: 10),
              RelBadge(q.reliability, full: true),
            ],
          ),
        ),
        if (q.reliability == 'D')
          InfoBanner(
            icon: Icons.help_outline_rounded,
            title: 'Estimation à confirmer',
            text: 'Ce prix n\'a pas été vérifié depuis plus de 30 jours ou fait l\'objet d\'un signalement. Il ne peut pas être présenté comme la meilleure offre.',
            color: C.rel['D']!.$2,
            fg: C.rel['D']!.$1,
          ),
        if (q.promo != null)
          InfoBanner(
            icon: Icons.local_offer_outlined,
            title: 'Promotion : ${q.product.promo!.label}',
            text:
                '${promoEffect(q)} ${q.product.promo!.conditions} Calculée à part du tarif standard.',
            color: C.promoSoft,
            fg: C.promo,
          ),
        AppCard(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
          child: Column(
            children: [
              for (final l in shown)
                Container(
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  decoration: BoxDecoration(
                    border: l == shown.last
                        ? null
                        : const Border(bottom: BorderSide(color: C.line)),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              l.label,
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: l.emphasis
                                    ? FontWeight.w700
                                    : FontWeight.w500,
                              ),
                            ),
                            if (l.detail != null &&
                                (full || l.label == 'Marge de change'))
                              Text(
                                l.detail!,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: C.muted,
                                  height: 1.4,
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 12),
                      Text(
                        l.value,
                        style: TextStyle(
                          fontSize: 15,
                          fontWeight: l.emphasis
                              ? FontWeight.w700
                              : FontWeight.w600,
                          fontFeatures: tabular,
                        ),
                      ),
                    ],
                  ),
                ),
              if (full)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(
                    'Source : $src',
                    style: const TextStyle(fontSize: 12, color: C.muted),
                  ),
                ),
            ],
          ),
        ),
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          spacing: 8,
          runSpacing: 4,
          children: [
            TextButton.icon(
              onPressed: () => setState(() => full = !full),
              style: TextButton.styleFrom(
                foregroundColor: C.leaf,
                minimumSize: const Size(48, 44),
              ),
              icon: Icon(
                full ? Icons.expand_less_rounded : Icons.calculate_outlined,
                size: 18,
              ),
              label: Text(
                full ? 'Masquer le détail' : 'Voir le calcul complet',
              ),
            ),
            TextButton.icon(
              onPressed: () => showReportSheet(context, q),
              style: TextButton.styleFrom(
                foregroundColor: C.danger,
                minimumSize: const Size(48, 44),
              ),
              icon: const Icon(Icons.flag_outlined, size: 18),
              label: const Text('Signaler un tarif faux'),
            ),
          ],
        ),
        AppCard(
          padding: EdgeInsets.zero,
          child: Column(
            children: [
              RowItem(
                icon: Icons.storefront_outlined,
                title: 'Voir la fiche ${q.provider.name}',
                subtitle: '${q.provider.type.label} · ${q.provider.regulator}',
                onTap: () => push(context, ProviderScreen(id: q.provider.id)),
              ),
              RowItem(
                icon: Icons.info_outline_rounded,
                title: 'Comment nous classons les offres',
                divider: false,
                onTap: () => push(context, const MethodologyScreen()),
              ),
            ],
          ),
        ),
        Btn(
          'Créer une alerte',
          style: BtnStyle.outline,
          icon: Icons.notifications_active_outlined,
          onPressed: _alert,
        ),
      ],
    );
  }

  Future<void> _alert() async {
    if (await requireAccount(context) && mounted) {
      showAlertSheet(
        context,
        from: widget.req.from,
        to: widget.req.to,
        current: widget.quote.received,
        providerId: widget.quote.provider.id,
      );
    }
  }
}

/// F6 — Redirection vers le prestataire (maquette « Redirection »).
void showRedirectSheet(BuildContext context, Quote q) {
  final ussd = q.product.ussd ?? q.provider.ussd;
  Future<void> open(Uri uri) async {
    // shortcut: le clic devrait être mesuré côté serveur (F6-05) ; pas d'API en phase « front d'abord ».
    final ok = await launchUrl(
      uri,
      mode: LaunchMode.externalApplication,
    ).catchError((_) => false);
    if (!ok && context.mounted)
      toast(context, 'Impossible d\'ouvrir ce lien sur cet appareil.');
  }

  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    builder: (ctx) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Logo(
                q.provider,
                square: true,
                size: 56,
                bg: C.mint,
                fg: C.forest,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'On vous emmène chez ${q.provider.name}',
              textAlign: TextAlign.center,
              style: Theme.of(ctx).textTheme.titleLarge,
            ),
            const SizedBox(height: 6),
            Text(
              ussd != null && q.provider.appLink == null
                  ? 'Vous finalisez l\'envoi avec le code USSD.'
                  : 'Vous finalisez l\'envoi dans leur application.',
              textAlign: TextAlign.center,
              style: const TextStyle(color: C.muted),
            ),
            const SizedBox(height: 16),
            for (final t in [
              'Vérifiez le montant final affiché par le prestataire avant de valider.',
              'Nous ne vous demanderons jamais votre code PIN ni vos numéros de carte.',
              if (q.product.affiliate) 'Lien d\'affiliation : nous pouvons être rémunérés, sans effet sur le classement.',
            ])
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(
                      Icons.check_circle_rounded,
                      color: C.leaf,
                      size: 20,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        t,
                        style: const TextStyle(fontSize: 14, height: 1.4),
                      ),
                    ),
                  ],
                ),
              ),
            const SizedBox(height: 8),
            if (ussd != null) ...[
              Btn(
                'Composer $ussd',
                icon: Icons.dialpad_rounded,
                onPressed: () => open(Uri(scheme: 'tel', path: ussd)),
              ),
              const SizedBox(height: 10),
            ],
            if (q.provider.appLink != null || q.provider.web != null)
              Btn(
                ussd == null ? 'Ouvrir ${q.provider.name}' : 'Ouvrir le site',
                style: ussd == null ? BtnStyle.forest : BtnStyle.outline,
                icon: Icons.open_in_new_rounded,
                onPressed: () =>
                    open(Uri.parse(q.provider.appLink ?? q.provider.web!)),
              ),
            const SizedBox(height: 4),
            Btn(
              'Annuler',
              style: BtnStyle.ghost,
              onPressed: () => Navigator.pop(ctx),
            ),
          ],
        ),
      ),
    ),
  );
}

/// F7-05 — Signaler un tarif faux.
void showReportSheet(BuildContext context, Quote q) {
  final ctrl = TextEditingController();
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    builder: (ctx) => Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        0,
        20,
        20 + MediaQuery.of(ctx).viewInsets.bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Signaler un tarif faux',
            style: Theme.of(ctx).textTheme.titleLarge,
          ),
          const SizedBox(height: 6),
          Text(
            '${q.provider.name} · ${q.product.label}. Nous répondons sous 48 h ; une erreur confirmée est corrigée en moins de 24 h.',
            style: const TextStyle(color: C.muted),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: ctrl,
            maxLines: 4,
            decoration: const InputDecoration(
              labelText: 'Qu\'avez-vous constaté ?',
              hintText: 'Ex. : frais réels de 500 FCFA, pas 250.',
            ),
          ),
          const SizedBox(height: 16),
          Btn(
            'Envoyer le signalement',
            onPressed: () async {
              final s = App.read(ctx);
              await s.repo.submit();
              s.update(
                () => s.contributions.insert(
                  0,
                  Contribution(
                    'report',
                    'Signalement · ${q.provider.name}',
                    DateTime.now(),
                  ),
                ),
              );
              if (ctx.mounted) {
                Navigator.pop(ctx);
                toast(context, 'Merci, votre signalement a été envoyé.');
              }
            },
          ),
        ],
      ),
    ),
  ).whenComplete(ctrl.dispose);
}
