import '../engine.dart';
import '../models.dart';
import 'mock_data.dart' as mock;

class OfflineException implements Exception {}

/// Point d'accès unique aux données. Les méthodes reprennent les points d'accès de l'API (9.4) ;
/// en phase « front d'abord », tout vient de mock_data.dart. Remplacer le corps par les appels HTTP.
class Repository {
  Repository()
    : countries = {for (final c in mock.countries) c.code: c},
      currencies = {for (final c in mock.currencies) c.code: c},
      providers = {for (final p in mock.providers) p.id: p} {
    engine = Engine(
      countries: countries,
      currencies: currencies,
      rates: mock.rates,
      providers: providers,
    );
  }

  final Map<String, Country> countries;
  final Map<String, Currency> currencies;
  final Map<String, Provider> providers;
  late final Engine engine;

  /// Démo du mode hors ligne (F14-02) : simule l'absence de réseau.
  bool offline = false;

  List<Country> get countryList => mock.countries;
  List<Product> get products => mock.products;
  List<MerchantOffer> get merchantOffers => mock.merchantOffers;
  List<mock.Article> get articles => mock.articles;
  List<(String, String)> get faq => mock.faq;
  List<(String, String)> get popularCorridors => mock.popularCorridors;

  Country country(String code) => countries[code]!;
  Currency currencyOf(String countryCode) =>
      currencies[countries[countryCode]!.currency]!;

  /// Réseaux mobile money disponibles dans un pays.
  List<Provider> networksIn(String countryCode) => providers.values
      .where(
        (p) =>
            p.type == ProviderType.mobileMoney &&
            p.countries.contains(countryCode),
      )
      .toList();

  List<Product> productsOf(String providerId) =>
      products.where((p) => p.providerId == providerId).toList();

  /// POST /v1/quotes
  Future<({List<Quote> available, List<Quote> unavailable})> quotes(
    SimRequest r, {
    Map<String, double> sentToday = const {},
  }) async {
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (offline) throw OfflineException();
    return engine.compare(
      products,
      r,
      now: DateTime.now(),
      sentToday: sentToday,
    );
  }

  /// Calcul hors ligne à partir des derniers tarifs connus (F14-02).
  ({List<Quote> available, List<Quote> unavailable}) cachedQuotes(
    SimRequest r,
    DateTime verifiedAt, {
    Map<String, double> sentToday = const {},
  }) => engine.compare(products, r, now: verifiedAt, sentToday: sentToday);

  /// POST /v1/receipts, POST /v1/reports — simulés.
  Future<void> submit() =>
      Future<void>.delayed(const Duration(milliseconds: 600));
}
