import 'package:flutter/material.dart';

import '../format.dart';
import '../models.dart';
import '../state.dart';
import '../theme.dart';
import '../widgets.dart';
import 'results.dart';

/// F1.a — Simulateur (maquette « Comparer — simulateur »).
class CompareScreen extends StatefulWidget {
  const CompareScreen({super.key, this.inverse = false, this.initial});
  final bool inverse;
  final SimRequest? initial;
  @override
  State<CompareScreen> createState() => _CompareScreenState();
}

class _CompareScreenState extends State<CompareScreen> {
  late String from, to;
  late bool inverse = widget.initial?.inverse ?? widget.inverse;
  late final amountCtrl = TextEditingController();
  ReceiveMode receiveMode = ReceiveMode.wallet;
  SendMode? sendMode;
  String? senderNet, receiverNet;
  bool withdrawal = false;

  @override
  void initState() {
    super.initState();
    final s = App.read(context);
    final i = widget.initial;
    from = i?.from ?? s.residence;
    to = i?.to ?? s.destination;
    receiveMode = i?.receiveMode ?? ReceiveMode.wallet;
    sendMode = i?.sendMode;
    senderNet = i?.senderNetwork ?? _preferred(s, from);
    receiverNet = i?.receiverNetwork;
    withdrawal = i?.includeWithdrawal ?? false;
    amountCtrl.text = amount(
      i?.amount ?? defaultAmount(_currency(s)),
      _currency(s),
    );
  }

  @override
  void dispose() {
    amountCtrl.dispose();
    super.dispose();
  }

  String? _preferred(AppState s, String country) => s.repo
      .networksIn(country)
      .where((n) => s.networks.contains(n.id))
      .firstOrNull
      ?.id;

  String _currency(AppState s) => s.repo.country(inverse ? to : from).currency;

  void _setCountries(AppState s, String f, String t) => setState(() {
    final oldCur = _currency(s);
    from = f;
    to = t;
    senderNet = _preferred(s, f);
    receiverNet = null;
    if (_currency(s) != oldCur)
      amountCtrl.text = amount(defaultAmount(_currency(s)), _currency(s));
  });

  @override
  Widget build(BuildContext context) {
    final s = App.of(context);
    final cur = _currency(s);
    final value = parseAmount(amountCtrl.text);
    final national = from == to;
    final sendNets = s.repo.networksIn(from), recvNets = s.repo.networksIn(to);

    Widget countryRow(
      String label,
      String code,
      VoidCallback onTap, {
      bool divider = false,
    }) => InkWell(
      onTap: onTap,
      child: Container(
        constraints: const BoxConstraints(minHeight: 64),
        decoration: BoxDecoration(
          border: divider
              ? const Border(bottom: BorderSide(color: C.line))
              : null,
        ),
        child: Row(
          children: [
            Flag(code),
            const SizedBox(width: 14),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                    color: C.muted,
                  ),
                ),
                Text(
                  s.repo.country(code).name,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );

    Widget netChoice(
      String label,
      List<Provider> nets,
      String? value,
      ValueChanged<String?> onChanged,
    ) => Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: C.muted,
          ),
        ),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              Pill(
                'Peu importe',
                selected: value == null,
                onTap: () => onChanged(null),
              ),
              for (final n in nets) ...[
                const SizedBox(width: 8),
                Pill(
                  n.name,
                  leading: Logo(n, size: 24),
                  selected: value == n.id,
                  onTap: () => onChanged(n.id),
                ),
              ],
            ],
          ),
        ),
      ],
    );

    return Screen(
      top: const TopBar(title: 'Comparer', close: true),
      bottom: Btn(
        'Comparer les offres',
        onPressed: value == null || value <= 0 ? null : () => _submit(s, value),
      ),
      gap: 18,
      children: [
        PillTabs(
          labels: const ['J\'envoie', 'Il reçoit'],
          index: inverse ? 1 : 0,
          onChanged: (i) => setState(() {
            final old = _currency(s);
            inverse = i == 1;
            if (_currency(s) != old)
              amountCtrl.text = amount(
                defaultAmount(_currency(s)),
                _currency(s),
              );
          }),
        ),
        Stack(
          children: [
            AppCard(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
              child: Column(
                children: [
                  countryRow('De', from, () async {
                    final c = await pickCountry(
                      context,
                      title: 'Pays de départ',
                    );
                    if (c != null) _setCountries(s, c, to);
                  }, divider: true),
                  countryRow('Vers', to, () async {
                    final c = await pickCountry(
                      context,
                      title: 'Pays d\'arrivée',
                    );
                    if (c != null) _setCountries(s, from, c);
                  }),
                ],
              ),
            ),
            Positioned(
              right: 16,
              top: 0,
              bottom: 0,
              child: Center(
                child: RoundIconButton(
                  Icons.swap_vert_rounded,
                  tooltip: 'Inverser',
                  bg: C.forest,
                  fg: Colors.white,
                  onTap: () => _setCountries(s, to, from),
                ),
              ),
            ),
          ],
        ),
        Column(
          children: [
            Text(
              inverse ? 'Il doit recevoir' : 'Vous envoyez',
              style: const TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w500,
                color: C.muted,
              ),
            ),
            const SizedBox(height: 6),
            IntrinsicWidth(
              child: TextField(
                controller: amountCtrl,
                textAlign: TextAlign.center,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                inputFormatters: [
                  AmountInput(decimals: s.repo.currencies[cur]!.decimals),
                ],
                onChanged: (_) => setState(() {}),
                style: const TextStyle(
                  fontSize: 56,
                  height: 1.1,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -1.5,
                  fontFeatures: tabular,
                ),
                decoration: InputDecoration(
                  filled: false,
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding: EdgeInsets.zero,
                  isDense: true,
                  hintText: '0',
                  semanticCounterText: '',
                  labelText: null,
                  suffixText: ' ${symbol(cur)}',
                  suffixStyle: const TextStyle(
                    fontSize: 30,
                    fontWeight: FontWeight.w700,
                    color: C.ink,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 8),
            Container(
              height: 32,
              padding: const EdgeInsets.symmetric(horizontal: 14),
              decoration: BoxDecoration(
                color: C.surface,
                borderRadius: BorderRadius.circular(R.pill),
              ),
              alignment: Alignment.center,
              child: Text(
                '$cur · ${s.repo.currencies[cur]!.name}',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
        if (national || sendNets.isNotEmpty) ...[
          if (sendNets.isNotEmpty)
            netChoice(
              'Votre réseau',
              sendNets,
              senderNet,
              (v) => setState(() => senderNet = v),
            ),
          if (national && recvNets.isNotEmpty)
            netChoice(
              'Réseau du destinataire',
              recvNets,
              receiverNet,
              (v) => setState(() => receiverNet = v),
            ),
        ],
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Il reçoit sur',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: C.muted,
              ),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final m in ReceiveMode.values)
                  Pill(
                    m.label,
                    selected: receiveMode == m,
                    onTap: () => setState(() => receiveMode = m),
                  ),
              ],
            ),
          ],
        ),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Vous payez avec',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: C.muted,
              ),
            ),
            const SizedBox(height: 10),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  Pill(
                    'Peu importe',
                    selected: sendMode == null,
                    onTap: () => setState(() => sendMode = null),
                  ),
                  for (final m in SendMode.values) ...[
                    const SizedBox(width: 8),
                    Pill(
                      m.label,
                      selected: sendMode == m,
                      onTap: () => setState(() => sendMode = m),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
        AppCard(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: SwitchRow(
            title: 'Inclure les frais de retrait',
            subtitle:
                'Ce qui reste au destinataire après retrait chez un agent.',
            value: withdrawal,
            onChanged: (v) => setState(() => withdrawal = v),
          ),
        ),
      ],
    );
  }

  void _submit(AppState s, double value) {
    final req = SimRequest(
      from: from,
      to: to,
      amount: value,
      inverse: inverse,
      sendMode: sendMode,
      receiveMode: receiveMode,
      senderNetwork: senderNet,
      receiverNetwork: from == to ? receiverNet : null,
      includeWithdrawal: withdrawal,
    );
    push(context, ResultsScreen(req: req));
  }
}
