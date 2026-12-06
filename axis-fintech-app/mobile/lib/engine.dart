/// Moteur de calcul (cahier des charges, section 7).
///
/// shortcut: tourne sur l'appareil avec des données fictives pour la phase « front d'abord » ;
/// le cahier des charges le place côté serveur (POST /v1/quotes) : à remplacer par l'appel API.
library;

import 'dart:math' as math;

import 'models.dart';

/// Seuil quotidien de gratuité PI-SPI, en FCFA (annexe A).
const piSpiFreeThreshold = 8000.0;

/// Date d'effet des règles PI-SPI pour les transferts entre pays de l'UEMOA (F4-03).
final piSpiRegionalDate = DateTime(2027, 6, 1);

class Engine {
  Engine({
    required this.countries,
    required this.currencies,
    required this.rates,
    required this.providers,
  });

  final Map<String, Country> countries;
  final Map<String, Currency> currencies;

  /// Taux de marché : unités de devise pour 1 EUR.
  final Map<String, double> rates;
  final Map<String, Provider> providers;

  double marketRate(String fromCur, String toCur) =>
      rates[toCur]! / rates[fromCur]!;

  OpType opFor(String from, String to) {
    final f = countries[from]!, t = countries[to]!;
    if (from == to) return OpType.op2;
    if (f.europe && t.westAfrica) return OpType.op6;
    if (f.westAfrica && t.europe) return OpType.op7;
    return OpType.op5;
  }

  bool _matches(String token, Country c) => switch (token) {
    '*' => true,
    'UEMOA' => c.uemoa,
    'EU' => c.europe,
    'WA' => c.westAfrica,
    _ => token == c.code,
  };

  /// Le produit couvre-t-il ce corridor, ce mode de réception et ces réseaux ?
  bool covers(Product p, SimRequest r) {
    final f = countries[r.from]!, t = countries[r.to]!;
    if (!p.from.any((x) => _matches(x, f)) || !p.to.any((x) => _matches(x, t)))
      return false;
    final national = r.from == r.to;
    final nationalOps = {OpType.op1, OpType.op2, OpType.op3};
    if (national != p.ops.any(nationalOps.contains)) return false;
    if (!p.receiveModes.contains(r.receiveMode)) return false;
    if (r.sendMode != null && !p.sendModes.contains(r.sendMode)) return false;
    if (p.network != null) {
      if (r.senderNetwork != null && p.network != r.senderNetwork) return false;
      if (r.receiverNetwork != null &&
          (p.interop
              ? r.receiverNetwork == p.network
              : r.receiverNetwork != p.network))
        return false;
    }
    return true;
  }

  double _round(double v, String cur) {
    final f = math.pow(10, currencies[cur]!.decimals);
    return (v * f).roundToDouble() / f;
  }

  String reliabilityOf(Product p, Duration age) {
    if (p.reported) return 'D';
    // Un devis lié au change de plus de 60 minutes non rafraîchi passe en D (6.4).
    if (p.live) return age.inMinutes <= 60 ? 'A' : 'D';
    if (age.inDays <= 7) return 'B';
    if (age.inDays <= 30) return 'C';
    return 'D';
  }

  /// Calcule une option pour un montant envoyé [m].
  /// [sentToday] : cumul déjà envoyé aujourd'hui sur le réseau d'envoi (compteur de gratuité, F4).
  Quote quoteFor(
    Product p,
    SimRequest r,
    double m, {
    required DateTime now,
    double sentToday = 0,
    bool withPromo = false,
  }) {
    final provider = providers[p.providerId]!;
    final f = countries[r.from]!, t = countries[r.to]!;
    final sc = f.currency, rc = t.currency;
    final verifiedAt = now.subtract(
      Duration(minutes: (p.verifiedDaysAgo * 24 * 60).round()),
    );
    final reliability = reliabilityOf(p, now.difference(verifiedAt));
    final rm = marketRate(sc, rc);

    Quote q({
      double fee = 0,
      double pi = 0,
      double tax = 0,
      double d = 0,
      double ra = 0,
      double fx = 0,
      double fr = 0,
      double rec = 0,
      double cost = 0,
      String? unavailable,
      Quote? promo,
    }) => Quote(
      product: p,
      provider: provider,
      sendCurrency: sc,
      receiveCurrency: rc,
      sent: m,
      fee: fee,
      piSpiFee: pi,
      taxes: tax,
      debited: d,
      marketRate: rm,
      appliedRate: ra,
      fxMargin: fx,
      withdrawal: fr,
      received: rec,
      cost: cost,
      reliability: reliability,
      verifiedAt: verifiedAt,
      unavailable: unavailable,
      promo: promo,
    );

    if (m < p.minAmount)
      return q(
        unavailable: 'Montant minimum : ${p.minAmount.toStringAsFixed(0)} $sc',
      );
    if (m > p.maxPerOp)
      return q(
        unavailable:
            'Au-delà du plafond par opération (${p.maxPerOp.toStringAsFixed(0)} $sc)',
      );
    if (m > p.maxPerDay)
      return q(
        unavailable:
            'Au-delà du plafond journalier (${p.maxPerDay.toStringAsFixed(0)} $sc)',
      );
    final tier = p.tiers.where((x) => x.contains(m)).firstOrNull;
    if (tier == null)
      return q(unavailable: 'Montant non couvert par la grille');

    final promo = withPromo ? p.promo : null;
    final fee = _round(promo?.feeOverride ?? tier.fee(m), sc);

    // PI-SPI : national entre opérateurs, ou entre pays UEMOA à partir du 1er juin 2027 (F4-03).
    var pi = 0.0;
    final piApplies =
        p.piSpi &&
        f.uemoa &&
        t.uemoa &&
        (r.from == r.to ? p.interop : !now.isBefore(piSpiRegionalDate));
    if (piApplies && sentToday + m > piSpiFreeThreshold) {
      final free = math.max(0.0, piSpiFreeThreshold - sentToday);
      pi = _round(p.piSpiRate * (p.piSpiWhole ? m : m - free), sc);
    }

    var tax = 0.0;
    for (final x in p.taxes) {
      tax += math.min(x.rate * (x.onFee ? fee + pi : m), x.cap);
    }
    tax = _round(tax, sc);

    final fees = fee + pi + tax;
    final ra = sc == rc
        ? 1.0
        : rm * (1 - p.fxMarginPct) * (1 + (promo?.rateBonusPct ?? 0));
    final d = _round(p.feeMode == FeeMode.added ? m + fees : m, sc);
    final converted = (p.feeMode == FeeMode.added ? m : m - fees) * ra;
    final wTier = r.includeWithdrawal
        ? p.withdrawalTiers.where((x) => x.contains(converted)).firstOrNull
        : null;
    final fr = wTier == null ? 0.0 : _round(wTier.fee(converted), rc);
    final rec = math.max(0.0, _round(converted - fr, rc));
    final cost = d - rec / rm;
    final fx = m * (rm - ra) / rm;

    Quote? promoQuote;
    if (!withPromo && p.promo != null) {
      promoQuote = quoteFor(
        p,
        r,
        m,
        now: now,
        sentToday: sentToday,
        withPromo: true,
      );
    }

    return q(
      fee: fee,
      pi: pi,
      tax: tax,
      d: d,
      ra: ra,
      fx: fx,
      fr: fr,
      rec: rec,
      cost: cost,
      promo: promoQuote,
    );
  }

  /// Calcul inverse : montant à envoyer pour que le destinataire reçoive au moins [target].
  /// shortcut: recherche par dichotomie, suppose le montant reçu croissant avec le montant envoyé ;
  /// à revoir si une grille réelle a des paliers en frais déduits qui cassent cette hypothèse.
  double inverse(
    Product p,
    SimRequest r,
    double target, {
    required DateTime now,
    double sentToday = 0,
  }) {
    double rec(double m) =>
        quoteFor(p, r, m, now: now, sentToday: sentToday).received;
    final sc = countries[r.from]!.currency;
    var hi = math.max(1.0, target / marketRate(sc, countries[r.to]!.currency));
    while (rec(hi) < target && hi < 1e12) {
      hi *= 2;
    }
    var lo = 0.0;
    for (var i = 0; i < 60; i++) {
      final mid = (lo + hi) / 2;
      if (rec(mid) >= target) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    final step = 1 / math.pow(10, currencies[sc]!.decimals);
    return (hi / step).ceilToDouble() * step;
  }

  /// Compare toutes les options d'un corridor (F1-02, F1-05).
  ({List<Quote> available, List<Quote> unavailable}) compare(
    List<Product> products,
    SimRequest r, {
    required DateTime now,
    Map<String, double> sentToday = const {},
  }) {
    final available = <Quote>[], unavailable = <Quote>[];
    for (final p in products.where((p) => covers(p, r))) {
      final st = sentToday[p.network] ?? 0;
      final m = r.inverse
          ? inverse(p, r, r.amount, now: now, sentToday: st)
          : r.amount;
      final q = quoteFor(p, r, m, now: now, sentToday: st);
      (q.unavailable == null ? available : unavailable).add(q);
    }
    return (available: rank(available), unavailable: unavailable);
  }

  /// Classement (7.3) : coût en % croissant, puis fiabilité, puis rapidité. Aucun critère commercial.
  static List<Quote> rank(List<Quote> qs) => [...qs]
    ..sort((a, b) {
      final c = a.costPct.compareTo(b.costPct);
      if (c != 0) return c;
      final r = a.reliability.compareTo(b.reliability);
      if (r != 0) return r;
      return a.product.delayMinutes.compareTo(b.product.delayMinutes);
    });

  /// Meilleure offre : la première option classée qui n'est pas « estimation à confirmer » (6.4).
  static Quote? best(List<Quote> ranked) =>
      ranked.where((q) => q.reliability != 'D').firstOrNull;
}
