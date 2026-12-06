/// Modèle de données (cahier des charges, section 9.3), réduit à ce que le front affiche.
library;

enum OpType {
  op1('Transfert national, même réseau'),
  op2('Transfert national entre opérateurs'),
  op3('Dépôt et retrait d\'espèces'),
  op4('Paiement marchand et facture'),
  op5('Transfert entre pays d\'Afrique de l\'Ouest'),
  op6('Envoi de la diaspora'),
  op7('Envoi vers l\'Europe'),
  op8('Encaissement marchand');

  const OpType(this.label);
  final String label;
}

enum SendMode {
  wallet('Portefeuille'),
  card('Carte'),
  account('Compte'),
  cash('Espèces');

  const SendMode(this.label);
  final String label;
}

enum ReceiveMode {
  wallet('Portefeuille'),
  account('Compte'),
  cash('Espèces');

  const ReceiveMode(this.label);
  final String label;
}

enum ProviderType {
  mobileMoney('Mobile money'),
  bank('Banque'),
  mto('Société de transfert'),
  fintech('Fintech'),
  aggregator('Agrégateur de paiement');

  const ProviderType(this.label);
  final String label;
}

enum FeeMode { added, deducted }

class Country {
  const Country(
    this.code,
    this.name,
    this.currency, {
    this.uemoa = false,
    this.europe = false,
  });
  final String code, name, currency;
  final bool uemoa, europe;
  bool get westAfrica => !europe;
}

class Currency {
  const Currency(this.code, this.name, this.symbol, this.decimals);
  final String code, name, symbol;
  final int decimals;
}

/// Palier : frais = fixe + taux × M, bornés par min et max (7.1).
class Tier {
  const Tier(
    this.min,
    this.max, {
    this.fixed = 0,
    this.pct = 0,
    this.minFee = 0,
    this.maxFee = double.infinity,
  });
  final double min, max, fixed, pct, minFee, maxFee;
  bool contains(double m) => m >= min && m <= max;
  double fee(double m) => (fixed + pct * m).clamp(minFee, maxFee);
}

/// Taxe = taux × base, plafonnée (7.1). La base est le montant envoyé ou les frais.
class Tax {
  const Tax(
    this.label,
    this.rate, {
    this.cap = double.infinity,
    this.onFee = false,
  });
  final String label;
  final double rate, cap;
  final bool onFee;
}

class Promo {
  const Promo(
    this.label,
    this.conditions, {
    this.feeOverride,
    this.rateBonusPct = 0,
  });
  final String label, conditions;
  final double? feeOverride;
  final double rateBonusPct;
}

/// Une offre d'un prestataire sur un ensemble de corridors.
class Product {
  const Product({
    required this.id,
    required this.providerId,
    required this.label,
    required this.from,
    required this.to,
    required this.ops,
    required this.sendModes,
    required this.receiveModes,
    required this.tiers,
    this.feeMode = FeeMode.added,
    this.fxMarginPct = 0,
    this.withdrawalTiers = const [],
    this.taxes = const [],
    this.network,
    this.interop = false,
    this.piSpi = false,
    this.piSpiRate = 0,
    this.piSpiWhole = false,
    this.minAmount = 0,
    this.maxPerOp = double.infinity,
    this.maxPerDay = double.infinity,
    required this.delayMinutes,
    required this.delayLabel,
    this.ussd,
    this.affiliate = false,
    required this.verifiedDaysAgo,
    this.live = false,
    this.reported = false,
    required this.source,
    this.promo,
  });

  final String id, providerId, label;

  /// Codes pays, ou « UEMOA », « EU », « WA » (Afrique de l'Ouest), « * ».
  final List<String> from, to;
  final Set<OpType> ops;
  final Set<SendMode> sendModes;
  final Set<ReceiveMode> receiveModes;
  final List<Tier> tiers;
  final FeeMode feeMode;
  final double fxMarginPct;

  /// Frais de retrait côté destinataire, en devise d'arrivée.
  final List<Tier> withdrawalTiers;
  final List<Tax> taxes;

  /// Réseau d'envoi (mobile money). `interop` : vers un autre réseau, via PI-SPI dans l'UEMOA.
  final String? network;
  final bool interop;
  final bool piSpi;
  final double piSpiRate;

  /// true : le taux PI-SPI s'applique à tout le montant ; false : à la part au-delà du seuil (annexe C, point 5).
  final bool piSpiWhole;
  final double minAmount, maxPerOp, maxPerDay;
  final int delayMinutes;
  final String delayLabel;
  final String? ussd;
  final bool affiliate;
  final double verifiedDaysAgo;
  final bool live, reported;
  final String source;
  final Promo? promo;
}

class Review {
  const Review(
    this.author,
    this.speed,
    this.reliability,
    this.service,
    this.text,
    this.daysAgo, {
    this.reply,
  });
  final String author, text;
  final int speed, reliability, service;
  final int daysAgo;
  final String? reply;
  double get mean => (speed + reliability + service) / 3;
}

class TariffChange {
  const TariffChange(this.daysAgo, this.text);
  final int daysAgo;
  final String text;
}

class Provider {
  const Provider({
    required this.id,
    required this.name,
    required this.type,
    required this.countries,
    required this.regulator,
    required this.license,
    this.ussd,
    this.appLink,
    this.web,
    this.supportPhone,
    this.supportEmail,
    this.reviews = const [],
    this.history = const [],
  });
  final String id, name, regulator, license;
  final ProviderType type;
  final List<String> countries;
  final String? ussd, appLink, web, supportPhone, supportEmail;
  final List<Review> reviews;
  final List<TariffChange> history;

  String get initials {
    final w = name.split(RegExp(r'\s+')).where((s) => s.isNotEmpty).toList();
    return (w.length > 1 ? '${w[0][0]}${w[1][0]}' : name.substring(0, 2))
        .toUpperCase();
  }

  double? get rating => reviews.isEmpty
      ? null
      : reviews.map((r) => r.mean).reduce((a, b) => a + b) / reviews.length;
}

/// Saisie du simulateur (F1-01).
class SimRequest {
  const SimRequest({
    required this.from,
    required this.to,
    required this.amount,
    this.inverse = false,
    this.sendMode,
    this.receiveMode = ReceiveMode.wallet,
    this.senderNetwork,
    this.receiverNetwork,
    this.includeWithdrawal = false,
  });

  final String from, to;

  /// Montant envoyé (devise de départ), ou montant à recevoir si [inverse].
  final double amount;
  final bool inverse;

  /// null : peu importe le mode d'envoi.
  final SendMode? sendMode;
  final ReceiveMode receiveMode;
  final String? senderNetwork, receiverNetwork;
  final bool includeWithdrawal;

  /// Garde le mode d'envoi et les réseaux ; pour les changer, construire un nouveau SimRequest.
  SimRequest copyWith({
    String? from,
    String? to,
    double? amount,
    bool? inverse,
    ReceiveMode? receiveMode,
    bool? includeWithdrawal,
  }) => SimRequest(
    from: from ?? this.from,
    to: to ?? this.to,
    amount: amount ?? this.amount,
    inverse: inverse ?? this.inverse,
    sendMode: sendMode,
    receiveMode: receiveMode ?? this.receiveMode,
    senderNetwork: senderNetwork,
    receiverNetwork: receiverNetwork,
    includeWithdrawal: includeWithdrawal ?? this.includeWithdrawal,
  );

  Map<String, dynamic> toJson() => {
    'from': from,
    'to': to,
    'amount': amount,
    'inverse': inverse,
    'sendMode': sendMode?.name,
    'receiveMode': receiveMode.name,
    'senderNetwork': senderNetwork,
    'receiverNetwork': receiverNetwork,
    'includeWithdrawal': includeWithdrawal,
  };

  factory SimRequest.fromJson(Map<String, dynamic> j) => SimRequest(
    from: j['from'],
    to: j['to'],
    amount: (j['amount'] as num).toDouble(),
    inverse: j['inverse'] ?? false,
    sendMode: j['sendMode'] == null
        ? null
        : SendMode.values.byName(j['sendMode']),
    receiveMode: ReceiveMode.values.byName(j['receiveMode'] ?? 'wallet'),
    senderNetwork: j['senderNetwork'],
    receiverNetwork: j['receiverNetwork'],
    includeWithdrawal: j['includeWithdrawal'] ?? false,
  );
}

class CalcLine {
  const CalcLine(this.label, this.value, {this.detail, this.emphasis = false});
  final String label, value;
  final String? detail;
  final bool emphasis;
}

/// Résultat chiffré d'une option (F1-02).
class Quote {
  Quote({
    required this.product,
    required this.provider,
    required this.sendCurrency,
    required this.receiveCurrency,
    required this.sent,
    required this.fee,
    required this.piSpiFee,
    required this.taxes,
    required this.debited,
    required this.marketRate,
    required this.appliedRate,
    required this.fxMargin,
    required this.withdrawal,
    required this.received,
    required this.cost,
    required this.reliability,
    required this.verifiedAt,
    this.unavailable,
    this.promo,
  });

  final Product product;
  final Provider provider;
  final String sendCurrency, receiveCurrency;
  final double sent,
      fee,
      piSpiFee,
      taxes,
      debited,
      marketRate,
      appliedRate,
      fxMargin,
      withdrawal,
      received,
      cost;
  final String reliability;
  final DateTime verifiedAt;

  /// Raison pour laquelle l'option n'est pas disponible (F1-05).
  final String? unavailable;

  /// Montant reçu avec la promotion, calculé à part (F1-06).
  final Quote? promo;

  double get costPct => debited == 0 ? 0 : cost / debited;
}

class MerchantOffer {
  const MerchantOffer({
    required this.name,
    required this.type,
    required this.countries,
    required this.pct,
    this.fixedPerTx = 0,
    this.monthlyFee = 0,
    this.payoutPct = 0,
    required this.settlementLabel,
    this.volumeTiers = const [],
  });
  final String name, settlementLabel;
  final ProviderType type;
  final List<String> countries;

  /// Commission par moyen de paiement (clé : « mm », « card », « transfer »).
  final Map<String, double> pct;
  final double fixedPerTx, monthlyFee, payoutPct;

  /// (volume mensuel minimal, remise en points de % sur la commission).
  final List<(double, double)> volumeTiers;
}
