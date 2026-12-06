import 'package:comparateur/data/mock_data.dart' as mock;
import 'package:comparateur/engine.dart';
import 'package:comparateur/models.dart';
import 'package:comparateur/screens/merchants.dart';
import 'package:comparateur/screens/receipt.dart';
import 'package:flutter_test/flutter_test.dart';

final now = DateTime(2026, 11, 29, 12);

Engine engine([List<Provider>? extra]) => Engine(
  countries: {for (final c in mock.countries) c.code: c},
  currencies: {for (final c in mock.currencies) c.code: c},
  rates: mock.rates,
  providers: {
    for (final p in [...mock.providers, ...?extra]) p.id: p,
  },
);

const x = Provider(
  id: 'x',
  name: 'Prestataire X',
  type: ProviderType.mto,
  countries: [],
  regulator: '',
  license: '',
);

Product diaspora({
  required String id,
  double fixed = 0,
  required double rate,
  bool live = true,
}) => Product(
  id: id,
  providerId: 'x',
  label: id,
  from: const ['FR'],
  to: const ['CI'],
  ops: const {OpType.op6},
  sendModes: const {SendMode.card},
  receiveModes: const {ReceiveMode.wallet},
  tiers: [Tier(1, 5000, fixed: fixed)],
  fxMarginPct: 1 - rate / 655.957,
  delayMinutes: 5,
  delayLabel: '',
  verifiedDaysAgo: 0.001,
  live: live,
  source: '',
);

Product national({String id = 'n', double rate = 0.005, bool whole = false}) =>
    Product(
      id: id,
      providerId: 'x',
      label: id,
      from: const ['BJ'],
      to: const ['BJ'],
      ops: const {OpType.op2},
      sendModes: const {SendMode.wallet},
      receiveModes: const {ReceiveMode.wallet},
      tiers: const [Tier(1, 2000000)],
      network: 'mtn',
      interop: true,
      piSpi: true,
      piSpiRate: rate,
      piSpiWhole: whole,
      delayMinutes: 0,
      delayLabel: '',
      verifiedDaysAgo: 1,
      source: '',
    );

void main() {
  const paris = SimRequest(from: 'FR', to: 'CI', amount: 200);
  const benin = SimRequest(from: 'BJ', to: 'BJ', amount: 50000);

  group('7.4 exemple 1 — Paris → Abidjan, 200 €', () {
    final e = engine([x]);
    final px = diaspora(id: 'X', fixed: 2, rate: 650),
        py = diaspora(id: 'Y', rate: 645);

    test('prestataire X : 130 000 FCFA, coût 3,82 € (1,89 %)', () {
      final q = e.quoteFor(px, paris, 200, now: now);
      expect(q.debited, 202);
      expect(q.received, 130000);
      expect(q.cost, closeTo(3.82, 0.005));
      expect(q.costPct, closeTo(0.0189, 0.00005));
    });

    test('prestataire Y : 129 000 FCFA, coût 3,34 € (1,67 %)', () {
      final q = e.quoteFor(py, paris, 200, now: now);
      expect(q.debited, 200);
      expect(q.received, 129000);
      expect(q.cost, closeTo(3.34, 0.005));
      expect(q.costPct, closeTo(0.0167, 0.00005));
    });

    test('Y est classé devant X malgré un montant reçu plus faible', () {
      final r = e.compare([px, py], paris, now: now).available;
      expect(r.map((q) => q.product.id), ['Y', 'X']);
    });

    test('à dépense égale (202 €), Y verserait 130 290 FCFA', () {
      expect(e.quoteFor(py, paris, 202, now: now).received, 130290);
    });
  });

  group('7.4 exemple 2 — PI-SPI, 50 000 FCFA entre opérateurs', () {
    final e = engine([x]);
    test('0,5 % sur tout le montant : 250 FCFA', () {
      expect(
        e.quoteFor(national(whole: true), benin, 50000, now: now).piSpiFee,
        250,
      );
    });
    test('0,5 % au-delà de 8 000 FCFA : 210 FCFA', () {
      expect(e.quoteFor(national(), benin, 50000, now: now).piSpiFee, 210);
    });
    test('gratuit sous le seuil quotidien', () {
      expect(e.quoteFor(national(), benin, 8000, now: now).piSpiFee, 0);
    });
    test('le cumul déjà envoyé réduit la part gratuite', () {
      expect(
        e.quoteFor(national(), benin, 5000, now: now, sentToday: 5000).piSpiFee,
        10,
      );
    });
  });

  test('règles PI-SPI entre pays de l\'UEMOA seulement à partir du 1er juin 2027 (F4-03)', () {
    final e = engine([x]);
    const p = Product(
      id: 'r',
      providerId: 'x',
      label: 'r',
      from: ['UEMOA'],
      to: ['UEMOA'],
      ops: {OpType.op5},
      sendModes: {SendMode.wallet},
      receiveModes: {ReceiveMode.wallet},
      tiers: [Tier(1, 1e7)],
      piSpi: true,
      piSpiRate: 0.005,
      delayMinutes: 0,
      delayLabel: '',
      verifiedDaysAgo: 1,
      source: '',
    );
    const r = SimRequest(from: 'BJ', to: 'CI', amount: 50000);
    expect(e.quoteFor(p, r, 50000, now: now).piSpiFee, 0);
    expect(e.quoteFor(p, r, 50000, now: DateTime(2027, 6, 1)).piSpiFee, 210);
  });

  test('frais déduits : le montant débité reste M', () {
    final e = engine([x]);
    const p = Product(
      id: 'd',
      providerId: 'x',
      label: 'd',
      from: ['BJ'],
      to: ['BJ'],
      ops: {OpType.op3},
      sendModes: {SendMode.cash},
      receiveModes: {ReceiveMode.wallet},
      tiers: [Tier(1, 1e7, pct: 0.01)],
      feeMode: FeeMode.deducted,
      delayMinutes: 0,
      delayLabel: '',
      verifiedDaysAgo: 1,
      source: '',
    );
    final q = e.quoteFor(p, benin, 50000, now: now);
    expect(q.debited, 50000);
    expect(q.received, 49500);
    expect(q.costPct, closeTo(0.01, 1e-9));
  });

  test('taxe plafonnée (Sénégal, 0,5 % plafonnée à 2 000 FCFA)', () {
    final e = engine();
    final wave = mock.products.firstWhere((p) => p.id == 'wave-sn');
    expect(
      e
          .quoteFor(
            wave,
            const SimRequest(from: 'SN', to: 'SN', amount: 1000000),
            1000000,
            now: now,
          )
          .taxes,
      2000,
    );
    expect(
      e
          .quoteFor(
            wave,
            const SimRequest(from: 'SN', to: 'SN', amount: 100000),
            100000,
            now: now,
          )
          .taxes,
      500,
    );
  });

  test('calcul inverse : le destinataire reçoit au moins la cible', () {
    final e = engine([x]);
    final p = diaspora(id: 'X', fixed: 2, rate: 650);
    final m = e.inverse(p, paris, 100000, now: now);
    expect(
      e.quoteFor(p, paris, m, now: now).received,
      greaterThanOrEqualTo(100000),
    );
    expect(e.quoteFor(p, paris, m - 0.01, now: now).received, lessThan(100000));
  });

  test("promotion calculée à part : frais ajoutés offerts, l'expéditeur paie moins (F1-06)", () {
    final e = engine();
    final sahel = mock.products.firstWhere((p) => p.id == 'sahel-eu-wa');
    const r = SimRequest(from: 'FR', to: 'ML', amount: 200);
    final q = e.quoteFor(sahel, r, 200, now: now);
    expect(q.debited, 203.5);
    expect(q.promo!.debited, 200);
    expect(q.promo!.received, q.received);
    expect(q.promo!.promo, isNull);
  });

  test('plafond : option indisponible avec sa raison (F1-05)', () {
    final e = engine([x]);
    final r = e.compare(
      [diaspora(id: 'X', rate: 650)],
      const SimRequest(from: 'FR', to: 'CI', amount: 9000),
      now: now,
    );
    expect(r.available, isEmpty);
    expect(r.unavailable.single.unavailable, contains('grille'));
  });

  group('fiabilité (6.4)', () {
    final e = engine();
    Product p({bool live = false, bool reported = false}) => diaspora(
      id: 'p',
      rate: 650,
      live: live,
    ).copyForTest(reported: reported);
    test(
      'devis en direct de moins de 60 min : A',
      () => expect(
        e.reliabilityOf(p(live: true), const Duration(minutes: 59)),
        'A',
      ),
    );
    test(
      'devis en direct périmé : D',
      () => expect(
        e.reliabilityOf(p(live: true), const Duration(minutes: 61)),
        'D',
      ),
    );
    test(
      'grille de 7 jours : B',
      () => expect(e.reliabilityOf(p(), const Duration(days: 7)), 'B'),
    );
    test(
      'grille de 8 à 30 jours : C',
      () => expect(e.reliabilityOf(p(), const Duration(days: 30)), 'C'),
    );
    test(
      'plus de 30 jours : D',
      () => expect(e.reliabilityOf(p(), const Duration(days: 31)), 'D'),
    );
    test(
      'signalement en cours : D',
      () => expect(e.reliabilityOf(p(reported: true), Duration.zero), 'D'),
    );
  });

  test('une option D n\'est jamais la meilleure offre', () {
    final e = engine([x]);
    final cheapButOld = diaspora(id: 'old', rate: 655, live: true);
    final r = e
        .compare(
          [cheapButOld, diaspora(id: 'ok', rate: 640)],
          paris,
          now: now.add(const Duration(hours: 2)),
        )
        .available;
    expect(r.first.product.id, 'old');
    expect(r.first.reliability, 'D');
    expect(
      Engine.best(r),
      isNull,
      reason: 'les deux devis en direct ont plus de 60 min',
    );
  });

  test(
    'les données de démonstration couvrent les 16 pays d\'Afrique de l\'Ouest',
    () {
      expect(mock.countries.where((c) => c.westAfrica).length, 16);
      for (final p in mock.products) {
        expect(
          mock.providers.any((x) => x.id == p.providerId),
          isTrue,
          reason: p.id,
        );
      }
    },
  );

  group('reçus (F7)', () {
    const sms =
        'MTN MoMo: Transfert de 50 000 FCFA vers 97 12 34 56 a Afiavi Houngbo reussi. Frais : 210 FCFA. Ref: AB12CD34. 28/11/2026';
    test('extraction', () {
      final f = parseReceipt(sms, mock.providers);
      expect(f.providerId, 'mtn');
      expect(f.amount, 50000);
      expect(f.fee, 210);
      expect(f.date, '28/11/2026');
    });
    test('masquage du numéro, du nom et de la référence', () {
      final m = maskReceipt(sms);
      expect(m, isNot(contains('97 12 34 56')));
      expect(m, isNot(contains('Afiavi')));
      expect(m, isNot(contains('AB12CD34')));
      expect(m, contains('50 000 FCFA'));
    });
  });

  test('coût marchand mensuel (F10)', () {
    const o = MerchantOffer(
      name: 'T',
      type: ProviderType.aggregator,
      countries: ['BJ'],
      pct: {'mm': 0.02},
      fixedPerTx: 10,
      monthlyFee: 1000,
      payoutPct: 0.01,
      settlementLabel: '',
      volumeTiers: [(100000, 0.005)],
    );
    final r = merchantCost(o, volume: 100000, basket: 10000, methods: {'mm'})!;
    // 100 000 × 1,5 % + 10 opérations × 10 + versement 1 000 + abonnement 1 000
    expect(r.monthly, closeTo(1500 + 100 + 1000 + 1000, 1e-6));
    expect(merchantCost(o, volume: 1, basket: 1, methods: {'card'}), isNull);
  });
}

extension on Product {
  Product copyForTest({required bool reported}) => Product(
    id: id,
    providerId: providerId,
    label: label,
    from: from,
    to: to,
    ops: ops,
    sendModes: sendModes,
    receiveModes: receiveModes,
    tiers: tiers,
    fxMarginPct: fxMarginPct,
    delayMinutes: delayMinutes,
    delayLabel: delayLabel,
    verifiedDaysAgo: verifiedDaysAgo,
    live: live,
    reported: reported,
    source: source,
  );
}
