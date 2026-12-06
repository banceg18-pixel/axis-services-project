<?php

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Blockchain\Providers\SimulatedTronProvider;
use App\Domain\Payment\PaymentRequestService;
use App\Domain\Payment\PaymentSimulator;
use App\Domain\Payment\PaymentStateMachine;
use App\Domain\Payment\TransferIngestor;
use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Jobs\Payments\AdvanceFinality;
use App\Jobs\Payments\ExpirePaymentRequests;
use App\Jobs\Payments\PollWalletTransfers;
use App\Models\BlockchainEvent;
use App\Models\BlockchainTransfer;
use App\Models\Payment;
use App\Models\ReconciliationCase;
use Brick\Math\BigInteger;
use Illuminate\Support\Facades\Event;

require_once __DIR__.'/helpers.php';

it('confirme un transfert exact solidifié et émet un événement par transition', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    Event::fake([PaymentStatusChanged::class]);

    paySend($request, $request->amount_expected);

    $request->refresh();
    expect($request->status)->toBe(PaymentStatus::Confirmed)
        ->and($request->amount_received)->toBe($request->amount_expected)
        ->and($request->payments()->first()->attribution)->toBe('auto_exact')
        ->and(BlockchainTransfer::first()->is_simulated)->toBeTrue();
    Event::assertDispatchedTimes(PaymentStatusChanged::class, 2);
    Event::assertDispatched(PaymentStatusChanged::class, fn ($e) => $e->to === PaymentStatus::Detected);
    Event::assertDispatched(PaymentStatusChanged::class, fn ($e) => $e->from === PaymentStatus::Detected && $e->to === PaymentStatus::Confirmed);
});

it('passe par « en confirmation » tant que le bloc n\'est pas solidifié', function () {
    [, $business] = merchant();
    $request = payCreate($business);

    $hash = paySend($request, $request->amount_expected, solidified: false);
    expect($request->fresh()->status)->toBe(PaymentStatus::Confirming);

    (new AdvanceFinality)->handle(app(TransferIngestor::class));
    expect($request->fresh()->status)->toBe(PaymentStatus::Confirming);

    paySim()->finalize($hash);
    (new AdvanceFinality)->handle(app(TransferIngestor::class));
    expect($request->fresh()->status)->toBe(PaymentStatus::Confirmed)
        ->and(BlockchainTransfer::first()->finality)->toBe('solidified');
});

it('gère un paiement partiel puis son complément', function () {
    [, $business] = merchant();
    $request = payCreate($business, '100');
    $expected = BigInteger::of($request->amount_expected);

    paySend($request, '60000000');
    expect($request->fresh()->status)->toBe(PaymentStatus::Underpaid)
        ->and($request->fresh()->amount_received)->toBe('60000000');

    paySend($request, $expected->minus(60000000));
    $request->refresh();
    expect($request->status)->toBe(PaymentStatus::Confirmed)
        ->and($request->amount_received)->toBe((string) $expected)
        ->and($request->payments()->pluck('attribution')->sort()->values()->all())->toBe(['auto_complement', 'auto_single_candidate']);
});

it('ouvre un dossier quand un montant sans correspondance arrive avec plusieurs demandes actives', function () {
    [, $business] = merchant();
    $a = payCreate($business, '100');
    payCreate($business, '200');

    paySend($a, '42000000');

    expect(ReconciliationCase::sole()->kind)->toBe('unmatched_amount')
        ->and(Payment::count())->toBe(0);
});

it('laisse non attribué un transfert sans aucune demande en cours', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentRequestService::class)->cancel($request, 'user', null);

    paySend($request, '5000000');

    expect(Payment::count())->toBe(0)->and(ReconciliationCase::count())->toBe(0)
        ->and(BlockchainTransfer::count())->toBe(1);
});

it('marque un paiement excédentaire', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'over');

    expect($request->fresh()->status)->toBe(PaymentStatus::Overpaid);
});

it('rattache un montant tronqué par une plateforme d\'échange, en paiement insuffisant', function () {
    config(['kassa.payments.unique_amount_step_units' => 4200, 'kassa.payments.unique_amount_max_units' => 4200]);
    [, $business] = merchant();
    $request = payCreate($business, '100');
    expect($request->amount_expected)->toBe('100004200');

    paySend($request, '100000000');

    expect($request->fresh()->status)->toBe(PaymentStatus::Underpaid)
        ->and(Payment::first()->attribution)->toBe('auto_tolerance');
});

it('ouvre un dossier de rapprochement quand l\'attribution est ambiguë', function () {
    config(['kassa.payments.unique_amount_step_units' => 100, 'kassa.payments.unique_amount_max_units' => 200]);
    [, $business] = merchant();
    $a = payCreate($business, '100');
    $b = payCreate($business, '100');

    paySend($a, '100000000'); // 100,00 : troncature possible des deux demandes

    $case = ReconciliationCase::sole();
    expect($case->kind)->toBe('ambiguous')
        ->and(collect($case->candidate_payment_request_ids)->sort()->values()->all())->toBe(collect([$a->id, $b->id])->sort()->values()->all())
        ->and(Payment::count())->toBe(0)
        ->and($a->fresh()->status)->toBe(PaymentStatus::Pending);
});

it('signale un paiement tardif en vérification manuelle', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'late');

    expect($request->fresh()->status)->toBe(PaymentStatus::ReviewRequired)
        ->and(ReconciliationCase::sole()->kind)->toBe('late_payment')
        ->and(Payment::count())->toBe(0);
});

it('rejette mauvais token, mauvais destinataire, TRX natif et mauvais réseau', function (string $scenario) {
    [, $business] = merchant();
    $request = payCreate($business);

    if ($scenario === 'wrong_network') {
        paySend($request, $request->amount_expected, options: ['network' => 'tron-nile']);
    } else {
        app(PaymentSimulator::class)->run($request, $scenario);
    }

    expect($request->fresh()->status)->toBe(PaymentStatus::Pending)
        ->and(Payment::count())->toBe(0)
        ->and(BlockchainTransfer::where('kind', 'trc20')->count())->toBe(0);
})->with(['wrong_token', 'wrong_recipient', 'trx_native', 'wrong_network']);

it('passe en échec une transaction annulée à la finalisation', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    app(PaymentSimulator::class)->run($request, 'failed');

    $request->refresh();
    expect($request->status)->toBe(PaymentStatus::Failed)
        ->and($request->amount_received)->toBe('0')
        ->and(BlockchainTransfer::sole()->tx_status)->toBe('reverted')
        ->and($request->statusHistories()->pluck('to_status')->all())->toContain('confirming');
});

it('ne crée qu\'un paiement pour un même événement reçu deux fois', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    $result = app(PaymentSimulator::class)->run($request, 'duplicate');

    expect(Payment::count())->toBe(1)
        ->and($result['ingestion'][1]['status'])->toBe('duplicate')
        ->and(BlockchainEvent::count())->toBe(1)
        ->and($request->fresh()->status)->toBe(PaymentStatus::Confirmed);

    // Même un nouvel événement (autre source) ne peut pas réattribuer le transfert.
    BlockchainEvent::query()->delete();
    app(TransferIngestor::class)->ingest($result['tx_hash'], payWallet($request), 'test', 'reconciliation');
    expect(Payment::count())->toBe(1);
});

it('passe en vérification manuelle si la finalité n\'est pas atteinte dans le délai', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    paySend($request, $request->amount_expected, solidified: false);

    $this->travel(11)->minutes();
    (new AdvanceFinality)->handle(app(TransferIngestor::class));

    expect($request->fresh()->status)->toBe(PaymentStatus::ReviewRequired);
});

it('expire les demandes en attente échues mais pas celles en cours de paiement', function () {
    [, $business] = merchant();
    $pending = payCreate($business, '10', extra: ['expires_in_minutes' => 5]);
    $inFlight = payCreate($business, '20', extra: ['expires_in_minutes' => 5]);
    paySend($inFlight, $inFlight->amount_expected, solidified: false);

    $this->travel(6)->minutes();
    (new ExpirePaymentRequests)->handle(app(PaymentStateMachine::class));

    expect($pending->fresh()->status)->toBe(PaymentStatus::Expired)
        ->and($inFlight->fresh()->status)->toBe(PaymentStatus::Confirming);
});

it('détecte par polling un transfert non encore ingéré', function () {
    [, $business] = merchant();
    $request = payCreate($business);
    paySim()->injectTokenTransfer(payRandomAddress(), payWallet($request), BigInteger::of($request->amount_expected));

    (new PollWalletTransfers)->handle(app(TransferIngestor::class));

    expect($request->fresh()->status)->toBe(PaymentStatus::Confirmed);
});

it('ne mélange jamais transferts simulés et demandes live', function () {
    config(['kassa.tron.provider' => 'trongrid', 'kassa.tron.usdt_contract' => payRandomAddress()->base58]);
    [, $business] = merchant();
    $live = payCreate($business, mode: 'live');

    $hash = paySim()->injectTokenTransfer(payRandomAddress(), payWallet($live), BigInteger::of($live->amount_expected));
    app(TransferIngestor::class)->ingest($hash, payWallet($live), 'test', 'test');

    expect($live->fresh()->status)->toBe(PaymentStatus::Pending)->and(Payment::count())->toBe(0);
});

it('n\'accepte pas de complément après acceptation d\'un paiement insuffisant', function () {
    [$user, $business] = merchant();
    $request = payCreate($business);
    paySend($request, '1000000');
    app(PaymentRequestService::class)->acceptUnderpaid($request->fresh(), 'user', $user->id);

    paySend($request, BigInteger::of($request->amount_expected)->minus(1000000));

    expect($request->fresh()->status)->toBe(PaymentStatus::Underpaid)
        ->and($request->fresh()->underpaid_accepted_at)->not->toBeNull()
        ->and(Payment::count())->toBe(1);
});

it('ignore les transactions simulées si le simulateur est désactivé', function () {
    config(['kassa.simulator_enabled' => false]);

    expect(fn () => app(SimulatedTronProvider::class))->toThrow(ProviderUnavailable::class);
});
