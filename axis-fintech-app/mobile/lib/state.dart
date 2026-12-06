import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'data/repository.dart';
import 'engine.dart';
import 'models.dart';

class HistoryEntry {
  HistoryEntry(
    this.req,
    this.at,
    this.bestProvider,
    this.bestReceived,
    this.receiveCurrency,
    this.savingEur,
  );
  final SimRequest req;
  final DateTime at;
  final String? bestProvider;
  final double? bestReceived;
  final String receiveCurrency;

  /// Écart entre le coût moyen des options comparées et la meilleure, en euros (F5-04).
  final double savingEur;

  Map<String, dynamic> toJson() => {
    'req': req.toJson(),
    'at': at.toIso8601String(),
    'p': bestProvider,
    'r': bestReceived,
    'c': receiveCurrency,
    's': savingEur,
  };
  factory HistoryEntry.fromJson(Map<String, dynamic> j) => HistoryEntry(
    SimRequest.fromJson(j['req']),
    DateTime.parse(j['at']),
    j['p'],
    (j['r'] as num?)?.toDouble(),
    j['c'],
    (j['s'] as num).toDouble(),
  );
}

enum AlertKind {
  tariff('Changement de tarif'),
  threshold('Seuil de montant reçu'),
  best('Nouvelle meilleure offre');

  const AlertKind(this.label);
  final String label;
}

class AlertItem {
  AlertItem({
    required this.id,
    required this.kind,
    required this.title,
    this.from,
    this.to,
    this.providerId,
    this.threshold,
    this.push = true,
    this.email = false,
    this.active = true,
  });
  final String id;
  final AlertKind kind;
  final String title;
  final String? from, to, providerId;
  final double? threshold;
  bool push, email, active;

  Map<String, dynamic> toJson() => {
    'id': id,
    'kind': kind.name,
    'title': title,
    'from': from,
    'to': to,
    'providerId': providerId,
    'threshold': threshold,
    'push': push,
    'email': email,
    'active': active,
  };
  factory AlertItem.fromJson(Map<String, dynamic> j) => AlertItem(
    id: j['id'],
    kind: AlertKind.values.byName(j['kind']),
    title: j['title'],
    from: j['from'],
    to: j['to'],
    providerId: j['providerId'],
    threshold: (j['threshold'] as num?)?.toDouble(),
    push: j['push'],
    email: j['email'],
    active: j['active'],
  );
}

class Contribution {
  Contribution(
    this.kind,
    this.title,
    this.at, {
    this.status = 'En cours de vérification',
    this.points = 0,
  });
  final String kind; // « receipt » ou « report »
  final String title;
  final DateTime at;
  final String status;
  final int points;

  Map<String, dynamic> toJson() => {
    'kind': kind,
    'title': title,
    'at': at.toIso8601String(),
    'status': status,
    'points': points,
  };
  factory Contribution.fromJson(Map<String, dynamic> j) => Contribution(
    j['kind'],
    j['title'],
    DateTime.parse(j['at']),
    status: j['status'],
    points: j['points'],
  );
}

class UserAccount {
  UserAccount(this.name, this.contact, this.method);
  final String name, contact, method;
  Map<String, dynamic> toJson() => {
    'name': name,
    'contact': contact,
    'method': method,
  };
  factory UserAccount.fromJson(Map<String, dynamic> j) =>
      UserAccount(j['name'], j['contact'], j['method']);
}

/// État de l'application, persisté sur l'appareil (F1-09, F9, F14-02).
class AppState extends ChangeNotifier {
  AppState(this.repo, this._prefs) {
    final raw = _prefs.getString(_key);
    if (raw != null) _load(jsonDecode(raw));
  }

  static const _key = 'state.v1';
  final Repository repo;
  final SharedPreferences _prefs;

  bool onboarded = false;
  String lang = 'fr';
  String residence = 'FR';
  String destination = 'ML';
  Set<String> networks = {};
  bool dataSaver = false;
  UserAccount? user;
  Map<String, bool> consents = {
    'cgu': false,
    'marketing': false,
    'analytics': false,
  };
  List<HistoryEntry> history = [];
  Set<String> favCorridors = {};
  Set<String> followedProviders = {};
  List<AlertItem> alerts = [];
  List<Contribution> contributions = [];
  Set<String> reviewed = {};
  bool notifPush = true, notifEmail = false;
  String notifFrequency = 'Immédiate';

  /// Compteur de gratuité PI-SPI du jour, par réseau (F4-01), déclaré ou issu des reçus.
  String _counterDay = '';
  Map<String, double> _sentToday = {};

  /// Date de dernière vérification connue par trajet, pour le mode hors ligne (F14-02).
  Map<String, DateTime> cache = {};

  bool get offline => repo.offline;
  set offline(bool v) {
    repo.offline = v;
    notifyListeners();
  }

  String get _today => DateTime.now().toIso8601String().substring(0, 10);
  Map<String, double> get sentToday =>
      _counterDay == _today ? _sentToday : const {};

  void declareSent(String network, double amount) {
    if (_counterDay != _today) {
      _counterDay = _today;
      _sentToday = {};
    }
    _sentToday[network] = (_sentToday[network] ?? 0) + amount;
    _save();
  }

  void resetSent(String network) {
    if (_counterDay == _today) _sentToday.remove(network);
    _save();
  }

  int get points => contributions.fold(0, (s, c) => s + c.points);

  double savingsIn(DateTime month) => history
      .where((h) => h.at.year == month.year && h.at.month == month.month)
      .fold(0.0, (s, h) => s + h.savingEur);
  double get totalSavings => history.fold(0.0, (s, h) => s + h.savingEur);

  void update(VoidCallback change) {
    change();
    _save();
  }

  /// Enregistre une comparaison : meilleure offre et économie estimée face au coût moyen (F5-04).
  void record(SimRequest req, List<Quote> qs, DateTime at) {
    final best = Engine.best(qs);
    var saving = 0.0;
    if (best != null && qs.length > 1) {
      final mean = qs.map((q) => q.cost).reduce((a, b) => a + b) / qs.length;
      saving =
          (mean - best.cost).clamp(0, double.infinity) /
          repo.engine.rates[best.sendCurrency]!;
    }
    addHistory(
      HistoryEntry(
        req,
        at,
        best?.provider.name,
        best?.received,
        repo.country(req.to).currency,
        saving,
      ),
    );
  }

  /// Contenu de démonstration au premier lancement : simulations sur plusieurs mois et un reçu vérifié.
  /// shortcut: données locales tant qu'il n'y a pas d'API ; à retirer quand le compte vient du serveur.
  void seedDemo() {
    if (history.isNotEmpty) return;
    final now = DateTime.now();
    for (final (req, daysAgo) in const [
      (SimRequest(from: 'BE', to: 'BJ', amount: 100), 130),
      (SimRequest(from: 'FR', to: 'CI', amount: 300), 95),
      (SimRequest(from: 'FR', to: 'SN', amount: 150), 62),
      (SimRequest(from: 'FR', to: 'ML', amount: 250), 33),
      (
        SimRequest(
          from: 'BJ',
          to: 'BJ',
          amount: 50000,
          senderNetwork: 'mtn',
          receiverNetwork: 'moov',
        ),
        3,
      ),
      (SimRequest(from: 'FR', to: 'ML', amount: 200), 1),
    ]) {
      final at = now.subtract(Duration(days: daysAgo));
      record(
        req,
        repo.engine.compare(repo.products, req, now: at).available,
        at,
      );
    }
    update(
      () => contributions.add(
        Contribution(
          'receipt',
          'Reçu · MTN MoMo · 50 000 FCFA',
          now.subtract(const Duration(days: 5)),
          status: 'Vérifié',
          points: 10,
        ),
      ),
    );
  }

  /// Alertes et favoris de démonstration à la première connexion.
  void seedAccountDemo() => update(() {
    if (alerts.isNotEmpty) return;
    alerts.addAll([
      AlertItem(
        id: 'demo-1',
        kind: AlertKind.threshold,
        title: 'France → Mali · reçu ≥ 131 000 FCFA',
        from: 'FR',
        to: 'ML',
        threshold: 131000,
      ),
      AlertItem(
        id: 'demo-2',
        kind: AlertKind.tariff,
        title: 'Tarifs de Kora Transfert',
        providerId: 'kora',
        email: true,
      ),
    ]);
    favCorridors.addAll({'FR-ML', 'BJ-BJ'});
    followedProviders.add('kora');
  });

  void addHistory(HistoryEntry e) => update(() {
    history.removeWhere(
      (h) => jsonEncode(h.req.toJson()) == jsonEncode(e.req.toJson()),
    );
    history.insert(0, e);
    if (history.length > 30) history = history.sublist(0, 30);
  });

  bool isFavCorridor(String from, String to) =>
      favCorridors.contains('$from-$to');
  void toggleFavCorridor(String from, String to) => update(() {
    if (!favCorridors.remove('$from-$to')) favCorridors.add('$from-$to');
  });
  void toggleFollow(String providerId) => update(() {
    if (!followedProviders.remove(providerId))
      followedProviders.add(providerId);
  });

  void signOut() => update(() => user = null);

  /// Suppression du compte et des données en libre-service (F9-04).
  Future<void> deleteEverything() async {
    await _prefs.remove(_key);
    _load({});
    onboarded = true;
    _save();
  }

  Map<String, dynamic> toJson() => {
    'onboarded': onboarded,
    'lang': lang,
    'residence': residence,
    'destination': destination,
    'networks': networks.toList(),
    'dataSaver': dataSaver,
    'user': user?.toJson(),
    'consents': consents,
    'history': history.map((h) => h.toJson()).toList(),
    'favCorridors': favCorridors.toList(),
    'followedProviders': followedProviders.toList(),
    'alerts': alerts.map((a) => a.toJson()).toList(),
    'contributions': contributions.map((c) => c.toJson()).toList(),
    'reviewed': reviewed.toList(),
    'notifPush': notifPush,
    'notifEmail': notifEmail,
    'notifFrequency': notifFrequency,
    'counterDay': _counterDay,
    'sentToday': _sentToday,
    'cache': cache.map((k, v) => MapEntry(k, v.toIso8601String())),
  };

  void _load(Map<String, dynamic> j) {
    List<T> list<T>(String k, T Function(Map<String, dynamic>) f) => [
      for (final x in (j[k] as List? ?? [])) f(x as Map<String, dynamic>),
    ];
    Set<String> set(String k) => {...(j[k] as List? ?? []).cast<String>()};
    onboarded = j['onboarded'] ?? false;
    lang = j['lang'] ?? 'fr';
    residence = j['residence'] ?? 'FR';
    destination = j['destination'] ?? 'ML';
    networks = set('networks');
    dataSaver = j['dataSaver'] ?? false;
    user = j['user'] == null ? null : UserAccount.fromJson(j['user']);
    consents = {
      'cgu': false,
      'marketing': false,
      'analytics': false,
      ...?(j['consents'] as Map?)?.cast<String, bool>(),
    };
    history = list('history', HistoryEntry.fromJson);
    favCorridors = set('favCorridors');
    followedProviders = set('followedProviders');
    alerts = list('alerts', AlertItem.fromJson);
    contributions = list('contributions', Contribution.fromJson);
    reviewed = set('reviewed');
    notifPush = j['notifPush'] ?? true;
    notifEmail = j['notifEmail'] ?? false;
    notifFrequency = j['notifFrequency'] ?? 'Immédiate';
    _counterDay = j['counterDay'] ?? '';
    _sentToday = {
      ...?(j['sentToday'] as Map?)?.map(
        (k, v) => MapEntry(k as String, (v as num).toDouble()),
      ),
    };
    cache = {
      ...?(j['cache'] as Map?)?.map(
        (k, v) => MapEntry(k as String, DateTime.parse(v)),
      ),
    };
  }

  void _save() {
    _prefs.setString(_key, jsonEncode(toJson()));
    notifyListeners();
  }
}

/// Donne accès à [AppState] dans l'arbre : `App.of(context)`.
class App extends InheritedNotifier<AppState> {
  const App({super.key, required AppState state, required super.child})
    : super(notifier: state);

  static AppState of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<App>()!.notifier!;
  static AppState read(BuildContext context) =>
      context.getInheritedWidgetOfExactType<App>()!.notifier!;
}
