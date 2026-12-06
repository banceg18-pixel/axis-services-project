<?php

namespace App\Jobs\Billing;

use App\Domain\Billing\BillingPeriod;
use App\Domain\Billing\InvoiceGenerator;
use App\Domain\Platform\PlatformSettings;
use App\Models\Business;
use App\Models\FeeLedgerEntry;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Clôture quotidienne : facture la dernière période close pour chaque commerçant ayant des écritures non facturées. */
final class GenerateInvoices implements ShouldQueue
{
    use Queueable;

    public function handle(InvoiceGenerator $generator, PlatformSettings $settings): void
    {
        $period = BillingPeriod::lastCompleted(now(), $settings->billingPolicy()['cycle']);

        FeeLedgerEntry::query()->whereNull('invoice_id')->where('created_at', '<', $period->endExclusive())
            ->select('business_id', 'mode')->distinct()->get()
            ->each(function (FeeLedgerEntry $row) use ($generator, $period) {
                $generator->generateFor(Business::findOrFail($row->business_id), $period->start, $period->end, $row->mode);
            });
    }
}
