<?php

use App\Jobs\Billing\GenerateInvoices;
use App\Jobs\Billing\RetryPendingSettlements;
use App\Jobs\Billing\RunDunning;
use Illuminate\Support\Facades\Schedule;

// Facturation des commissions (docs/BLOCKCHAIN_DESIGN.md §8).
Schedule::job(new GenerateInvoices)->dailyAt('01:00')->withoutOverlapping()->onOneServer();
Schedule::job(new RunDunning)->dailyAt('08:00')->withoutOverlapping()->onOneServer();
Schedule::job(new RetryPendingSettlements)->everyMinute()->withoutOverlapping()->onOneServer();
