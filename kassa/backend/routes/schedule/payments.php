<?php

use App\Jobs\Payments\AdvanceFinality;
use App\Jobs\Payments\ExpirePaymentRequests;
use App\Jobs\Payments\PollWalletTransfers;
use Illuminate\Support\Facades\Schedule;

// Paiements : détection, finalité, expiration, réconciliation (docs/ARCHITECTURE.md §8).
Schedule::job(new PollWalletTransfers)->name('payments:poll')->everyThirtySeconds()->withoutOverlapping();
Schedule::job(new AdvanceFinality)->name('payments:finality')->everyFifteenSeconds()->withoutOverlapping();
Schedule::job(new ExpirePaymentRequests)->name('payments:expire')->everyMinute()->withoutOverlapping();
Schedule::job(new PollWalletTransfers((int) config('kassa.tron.reconciliation_lookback_hours')))
    ->name('payments:reconcile')->everyTenMinutes()->withoutOverlapping();
