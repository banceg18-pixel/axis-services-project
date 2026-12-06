# Kassa — Conception blockchain, paiements et commissions

> Statut : brouillon phase 1. Les paramètres marqués **[CONFIG]** sont configurables ; **[À VALIDER]** = décision non approuvée.

## 1. Réseau et token

| Paramètre | Valeur | Source / remarque |
|---|---|---|
| Réseau | TRON Mainnet | Seul réseau du MVP |
| Token | USDT (Tether) TRC-20 | |
| Contrat | `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` **[CONFIG]** | Adresse publiquement documentée du contrat USDT TRC-20. **À revérifier par l'administrateur sur la page officielle de Tether avant la mise en production.** Jamais acceptée depuis une requête client. |
| Décimales | 6 | Lues aussi via `decimals()` au démarrage : si ≠ 6, le service refuse de démarrer |
| Événement | `Transfer(address,address,uint256)` — topic0 `ddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef` | |
| Bloc | ~3 s | |

Un transfert de **TRX natif** (`TransferContract`) n'est **jamais** interprété comme un paiement USDT : seuls les logs `Transfer` émis par le contrat configuré dans une transaction `TriggerSmartContract` réussie sont pris en compte.

## 2. Représentation des montants

- Stockage : unités entières (`1 USDT = 1 000 000`), colonnes `NUMERIC(38,0)`, objets `Brick\Math\BigInteger` en PHP, **chaînes** dans le JSON de l'API (`"amount": "100.004217"` + `"amount_units": "100004217"`).
- Frontend : aucun calcul ; formatage d'affichage uniquement à partir de la chaîne.
- Commission : `round_half_up(base_units × rate_bps / 10 000)` en unités entières. Règle unique dans `FeeCalculator`.

## 3. Modèle d'adresses — évaluation et décision

### Option A — Adresse principale unique du commerçant + montant unique (retenue pour le MVP)
Toutes les demandes d'un commerçant pointent vers son adresse principale. Pour lever l'ambiguïté, chaque demande active reçoit un **montant attendu unique** : `amount_expected = amount_requested + suffixe`.

- Suffixe : multiple de **100 unités (0,0001 USDT)** entre 0,0001 et 0,0999 **[CONFIG]** → 999 créneaux simultanés par (adresse, montant de base).
- Le suffixe est payé par le client (< 0,10 USDT). La commission est calculée sur `amount_requested` **[À VALIDER]**.
- Alloué par `UniqueAmountAllocator` sous verrou ; garanti par l'index unique partiel sur (`wallet_address_id`, `amount_expected`) pour les statuts actifs.
- La page affiche clairement « Envoyez exactement **100,0042 USDT** » avec un bouton de copie du montant.
- **Limites** : un client payant depuis une plateforme d'échange qui tronque les décimales ou déduit les frais du montant enverra un montant différent → attribution par tolérance ou file manuelle. L'adresse du commerçant peut aussi recevoir des fonds sans rapport avec Kassa : ils restent « non attribués », sans alerte.
- **Avantages** : 100 % non custodial, aucune gestion de clé, fonds directement sur une seule adresse (pas de consolidation), simple.

### Option B — Adresse unique par demande dérivée d'une clé publique étendue (xPub)
TRON utilise secp256k1 (BIP44, coin type 195) : dériver des adresses depuis une xPub fournie par le commerçant est **techniquement possible** sans clé privée (c'est le modèle de la référence visuelle, conçu pour Bitcoin).
- **Avantage** : attribution sans ambiguïté par adresse.
- **Inconvénients bloquants pour le MVP** :
  1. Les USDT sont dispersés sur des centaines d'adresses ; pour les regrouper, le commerçant doit payer des frais d'énergie/bande passante TRON **sur chaque adresse** (plusieurs TRX par transfert USDT sans énergie louée) — coût potentiellement significatif par paiement.
  2. Les portefeuilles grand public (Trust Wallet, TronLink) n'exposent pas de manière fiable l'export d'une xPub TRON ; Ledger non plus via son interface standard. Onboarding difficile.
  3. Risque d'erreur de chemin de dérivation → fonds sur des adresses que le portefeuille du commerçant n'affiche pas.
- **Décision** : non retenue au MVP ; documentée comme évolution (D-004).

### Option C — Adresses gérées par Kassa (garde)
Exclue : modèle custodial interdit par le cahier des charges.

## 4. Vérification du contrôle de l'adresse commerçant

Une saisie d'adresse ne prouve rien. Deux méthodes :

1. **Signature de message** (TronLink et portefeuilles compatibles `signMessageV2`) : Kassa génère un défi `Kassa: vérification de l'adresse T… pour <business_id> — nonce <aléa> — <date>` (expire en 15 min). Le commerçant signe dans son portefeuille (via l'extension TronLink sur la page, ou en collant la signature). Le backend recompose le message préfixé (`\x19TRON Signed Message:\n` + longueur), applique Keccak-256, récupère la clé publique (ecrecover secp256k1), dérive l'adresse et la compare. Gratuit.
2. **Micro-transfert de preuve** (portefeuilles sans signature de message, ex. Trust Wallet) : Kassa demande l'envoi de **1,xxxxxx TRX** (montant aléatoire unique) **depuis** l'adresse à vérifier **vers l'adresse de vérification de Kassa [CONFIG, définie par l'admin]**, dans les 24 h. Le job de vérification recherche un `TransferContract` réussi `from = adresse`, `to = adresse Kassa`, `amount = défi`, solidifié. Coût pour le commerçant : ~1 TRX + bande passante. Le TRX envoyé n'est pas restitué (mentionné à l'écran) **[À VALIDER : montant]**.

Une connexion de portefeuille (TronLink / WalletConnect) n'est qu'un moyen d'obtenir une signature : elle ne donne à Kassa aucun pouvoir de dépense, et l'interface le dit explicitement.

## 5. Fournisseur blockchain

### Comparatif (à confirmer sur les offres actuelles avant contractualisation)

| Fournisseur | Points forts | Points faibles |
|---|---|---|
| **TronGrid** (opéré par la TRON DAO) | API officielle ; endpoints `GET /v1/accounts/{addr}/transactions/trc20` (filtres `only_to`, `only_confirmed`, `contract_address`, `min_timestamp`) ; endpoints `walletsolidity` pour l'état irréversible ; clé API gratuite | Pas de webhooks push à notre connaissance → polling ; limites de débit selon plan |
| TronScan API | Bonne couverture, indexation TRC-20 | Orientée explorateur ; à utiliser comme **source secondaire** de contrôle |
| Nœuds managés (QuickNode, GetBlock, Ankr…) | SLA, API JSON-RPC/HTTP TRON complète, certains offrent des flux/notifications | Payants ; fonctionnalités événementielles variables |
| Nœud TRON auto-hébergé (FullNode) | Indépendance totale | Stockage de plusieurs To, exploitation lourde — hors MVP |

**Recommandation** **[À VALIDER]** : TronGrid comme fournisseur principal (polling), avec une interface `TronProvider` permettant d'ajouter un second fournisseur pour la vérification croisée ou la bascule. Webhooks fournisseur supportés par l'architecture (endpoint signé), activés seulement si le fournisseur retenu en propose.

### Interface (couche d'abstraction)
```php
interface TronProvider {
    /** Transferts TRC-20 entrants vers $address pour le contrat configuré, depuis $since. */
    public function incomingTrc20Transfers(TronAddress $address, CarbonImmutable $since, ?string $cursor): TransferPage;
    /** Reçu de transaction depuis l'état solidifié (null si pas encore solidifié). */
    public function solidifiedTransactionInfo(string $txHash): ?TransactionInfo;
    /** Reçu depuis l'état courant (bloc inclus, non irréversible). */
    public function transactionInfo(string $txHash): ?TransactionInfo;
    public function latestSolidifiedBlock(): int;
    public function health(): ProviderHealth;
}
```
Implémentations : `TronGridProvider`, `SimulatedTronProvider` (mode test uniquement), `NullTronProvider` (aucune config → état « non configuré », jamais de confirmation).

## 6. Détection, vérification, attribution

### 6.1 Ingestion
Sources : (a) polling `PollWalletTransfers` des adresses ayant au moins une demande active ou en délai de grâce ; (b) webhook fournisseur éventuel ; (c) réconciliation périodique. Toutes produisent un `blockchain_event` brut avec `dedupe_key = network:tx_hash:log_index`. Un doublon est ignoré silencieusement (idempotence) mais compté en métrique.

### 6.2 Vérification indépendante (`TransferVerifier`)
Un événement (même issu d'un webhook signé) n'est **jamais** cru sur parole. Pour chaque `tx_hash`, le backend interroge le fournisseur et vérifie :

1. Réseau = mainnet configuré (l'URL du fournisseur est liée au réseau ; contrôle aussi du bloc genèse au démarrage).
2. Transaction de type `TriggerSmartContract`, `receipt.result = SUCCESS` (sinon → `failed` si attribuée).
3. Log `Transfer` dont l'adresse émettrice = **contrat USDT configuré** (comparaison en hex normalisé).
4. `to` (topic 2) = adresse attendue ; `from` (topic 1) enregistré.
5. Montant = `data` du log (uint256) → unités.
6. `log_index` pour distinguer plusieurs transferts dans une même transaction.
7. Bloc et finalité : `included` (dans un bloc) ou `solidified` (présent via `walletsolidity`).
8. Absence de traitement antérieur (contrainte unique `network, tx_hash, log_index`).

### 6.3 Attribution (`PaymentMatcher`)
Pour un transfert TRC-20 vérifié vers l'adresse A, de montant X, horodaté T :

1. Candidats = demandes sur A, **dans le même mode** (test/production), avec `created_at ≤ T` (à la tolérance d'horloge près) et statut `pending`, `detected`, `confirming`, `underpaid`, ou `expired` dont `grace_until ≥ T` ; une demande dont un paiement insuffisant a déjà été accepté est exclue.
2. **Correspondance exacte** (`auto_exact`) : une seule demande non encore payée dont `amount_expected = X`.
3. **Complément** (`auto_complement`) : une seule demande déjà partiellement payée dont le reste dû (`amount_expected − amount_received`) = X.
4. **Troncature** (`auto_tolerance`) : une seule demande non payée dont `amount_expected` tronqué à 2 ou 4 décimales = X (plateformes d'échange qui arrondissent) ; la demande reste `underpaid` si l'écart dépasse la tolérance **[CONFIG, défaut 0]**.
5. **Candidat unique** (`auto_single_candidate`) : aucune correspondance de montant ci‑dessus, mais **une seule** demande active sur l'adresse → le transfert y est rattaché comme paiement partiel ou excédentaire (le statut final `underpaid` / `overpaid` est déterminé par `PaymentProgress`).
6. **Plusieurs candidats** → dossier de rapprochement `ambiguous` (étapes 2‑4) ou `unmatched_amount` (étape 5) + `review_required` sur la demande concernée si identifiable. Aucune intervention manuelle ne modifie la vérité blockchain.
7. **Paiement tardif** : une demande `expired` encore en délai de grâce dont le montant correspond → dossier `late_payment` + `review_required`.
8. **Aucun candidat** → transfert **non attribué** (visible par le commerçant dans « Transferts entrants non attribués », sans alerte : l'adresse peut recevoir d'autres fonds).

L'attribution est faite dans une transaction SQL avec verrou sur le transfert et les demandes candidates ; un transfert déjà rattaché à un paiement ou déjà dans un dossier de rapprochement n'est jamais retraité.

### 6.4 Politique de confirmation **[CONFIG]**
- `detected` : transfert vu (transaction trouvée, éventuellement pas encore dans un bloc solidifié).
- `confirming` : inclus dans un bloc, non solidifié.
- `confirmed` : la transaction est retournée par l'état **solidifié** du nœud (bloc irréversible, confirmé par plus de 2/3 des Super Representatives — environ 19 blocs, ~1 minute) **+ N blocs supplémentaires** (défaut **N = 0**, configurable).
- Délai max d'attente de solidification : 10 min **[CONFIG]** ; au-delà → `review_required` et alerte opérations.
- La page de paiement ne montre jamais « confirmé » avant le statut serveur `confirmed`.

### 6.5 Résilience
- Retries exponentiels (1 s, 4 s, 16 s, 60 s, 5 min) sur erreurs 5xx/timeouts ; respect des en-têtes de limite de débit.
- Disjoncteur : après N échecs consécutifs, le fournisseur passe « dégradé » (affiché dans l'admin et sur la page de paiement : « Vérification retardée, votre paiement sera pris en compte »).
- Réconciliation `ReconcileRecent` : re-scan des 6 dernières heures **[CONFIG]** pour toutes les adresses actives ; rattrape les transferts manqués pendant une panne.
- Paiements tardifs : la surveillance d'une adresse continue tant qu'une demande est en délai de grâce (défaut 72 h après expiration **[CONFIG]**).

## 7. Machine d'états des demandes de paiement

```
created ──► pending ──► detected ──► confirming ──► confirmed
               │            │             │      └─► underpaid ──► (complément) ──► confirming
               │            │             │      └─► overpaid
               │            │             └─────────► failed
               │            └──────────────────────► failed
               ├──► expired ──(transfert tardif)──► review_required
               ├──► cancelled            (uniquement sans transfert attribué)
               └──► review_required (ambiguïté)

review_required ──(action admin motivée)──► confirmed | underpaid | overpaid | expired | failed
underpaid ──(grâce écoulée)──► reste underpaid (final) ; le commerçant peut « accepter le montant reçu » (audité)
```

Toute transition hors de ce graphe lève une exception. Les statuts **finaux** (`confirmed`, `overpaid`, `failed`, `cancelled`, `expired` sans transfert) ne peuvent être modifiés que par une **correction administrative motivée et auditée**, qui ne modifie jamais les données du transfert blockchain lui-même.

Webhooks émis : `payment.created`, `payment.detected`, `payment.confirmed`, `payment.underpaid`, `payment.overpaid`, `payment.expired`, `payment.failed`, `payment.cancelled`, `payment.review_required`.

## 8. Commissions

### 8.1 Calcul
- Déclencheur : transition vers `confirmed` ou `overpaid` (et `underpaid` accepté par le commerçant).
- Base **[À VALIDER]** : `amount_requested` pour `confirmed`/`overpaid` ; `amount_received` pour `underpaid` accepté.
- Règle applicable : celle en vigueur à la **date de confirmation** (override commerçant prioritaire sur le défaut), figée dans `fee_rule_snapshot` et `fee_ledger_entries.fee_rule_id`.
- Montant : `max(min_fee, round_half_up(base × rate_bps / 10 000) + fixed_fee)`.
- Unicité : index unique partiel `fee_ledger_entries(payment_request_id) WHERE type='fee'` + création dans la même transaction SQL que la transition d'état → **impossible de compter deux fois**.
- Taux par défaut de démonstration : 200 bps (2 %) — **valeur de démo, pas un tarif approuvé**.

### 8.2 Corrections
Jamais de suppression ni de modification d'une écriture. Une correction = écriture `reversal` (montant opposé, `reverses_entry_id`) et/ou `adjustment` (motif obligatoire, auteur admin, audit). Un changement de taux ne s'applique qu'aux confirmations **postérieures** à `valid_from`.

### 8.3 Facturation
- Cycle **[CONFIG]** : mensuel (défaut), hebdomadaire ou N jours ; date d'échéance = émission + 14 j **[CONFIG]** ; minimum de facturation **[CONFIG]** (en dessous, report sur la période suivante).
- `GenerateInvoices` : pour chaque commerçant dont la période est close, sélectionne sous verrou les écritures `invoice_id IS NULL` de la période, crée la facture `issued` avec ses `invoice_items` (unique sur `fee_ledger_entry_id`) et marque les écritures. Idempotent : clé unique (`business_id`, `period_start`, `period_end`).
- Crédit existant (trop-perçu antérieur) imputé automatiquement et tracé.
- Statuts : `draft → issued → partially_paid → paid` ; `issued|partially_paid → overdue` à échéance ; `cancelled`, `disputed` par action admin motivée.

### 8.4 Règlement des commissions
1. Le commerçant voit les instructions : montant, **adresse de réception Kassa** (`platform_settings.fee_collection_address`, définie et validée par un super-admin, double confirmation, auditée — **jamais codée en dur** ; si absente, le bouton de règlement est désactivé avec le message « Instructions de règlement non configurées »).
2. Il envoie les USDT puis soumet le **hash de transaction**.
3. `VerifySettlement` vérifie on-chain (mêmes règles que §6.2) : contrat USDT, `to` = adresse Kassa, montant, solidifié, hash jamais utilisé.
4. Si `from` est une adresse vérifiée du commerçant → `confirmed` automatiquement ; sinon (ex. envoi depuis une plateforme d'échange) → `review_required`, validation par un admin finance avec motif.
5. Allocation sur les factures ouvertes de la plus ancienne à la plus récente ; reliquat = crédit.
6. Une capture d'écran ou une déclaration ne suffit jamais.

### 8.5 Relances et suspension **[CONFIG]**
Relances : J-3, J0, J+3, J+7. Suspension (si activée) à J+15 : la suspension bloque la **création de nouvelles demandes** live ; les demandes en cours restent surveillées, les données et l'historique restent consultables. Réactivation automatique au règlement complet ou manuelle motivée.

## 9. Mode test
- `SimulatedTronProvider` : le commerçant (ou les tests) déclenche depuis l'interface « Simuler un paiement » (montant exact, partiel, excédentaire, tardif, double envoi, transaction échouée, mauvais token).
- Les transferts simulés ont `is_simulated = true`, un hash préfixé `sim_`, et apparaissent avec un badge « Simulation ». Ils ne peuvent jamais être attribués à une demande `live` (contrainte applicative + contrôle `mode`).
- Option : TRON **Nile testnet** avec un contrat de test, pour des essais réels sans fonds.
