# Application mobile — comparateur de frais

Front Flutter (Android, iOS, web) du comparateur décrit dans le cahier des charges v1.0.
Phase « front d'abord » : aucune API, toutes les données viennent de `lib/data/mock_data.dart` (tarifs **fictifs**).

## Lancer

```
flutter pub get
flutter run -d chrome      # ou un appareil Android
flutter test               # tests du moteur de calcul (section 7)
```

Connexion de démonstration : n'importe quel numéro, code `123456`.

## Organisation

| Fichier | Rôle |
|---|---|
| `lib/theme.dart` | Jetons du design system de la maquette (couleurs, rayons, ombres, police Plus Jakarta Sans) |
| `lib/models.dart` | Modèle de données (9.3) réduit au front |
| `lib/engine.dart` | Moteur de calcul (7) : paliers, PI-SPI, taxes, change, retrait, calcul inverse, classement, fiabilité A–D |
| `lib/data/mock_data.dart` | Pays, devises, taux, prestataires, grilles, offres marchands, contenus — fictifs |
| `lib/data/repository.dart` | Point d'accès unique aux données ; à brancher sur l'API (`POST /v1/quotes`, etc.) |
| `lib/state.dart` | État de l'app persisté sur l'appareil (profil, historique, favoris, alertes, contributions, compteur PI-SPI) |
| `lib/widgets.dart` | Composants partagés (boutons, cartes, badges de fiabilité, barre du haut…) |
| `lib/screens/` | Écrans, un fichier par module (voir `docs/fonctionnalites-et-parcours.md`) |

## Écrans → exigences

| Écran | Modules |
|---|---|
| `onboarding.dart` | F0, F9-02, F14-01 |
| `home.dart` | Accueil, F5-04 |
| `compare.dart`, `results.dart`, `detail.dart` | F1, F4, F6, F7-05, F16-03 |
| `providers.dart` | F2, F8 |
| `follows.dart` | F5, F9-03 |
| `auth.dart` | F9-01 |
| `receipt.dart` | F7 |
| `merchants.dart` | F10 |
| `content.dart` | F3, F15, F16 |
| `profile.dart` | F9-02, F9-04, F14 |
