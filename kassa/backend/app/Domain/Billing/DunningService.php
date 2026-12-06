<?php

namespace App\Domain\Billing;

use App\Domain\Audit\AuditLogger;
use App\Domain\Platform\PlatformSettings;
use App\Enums\InvoiceStatus;
use App\Models\Business;
use App\Models\Invoice;
use App\Notifications\Billing\InvoiceReminderNotification;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Notification;

/**
 * Passage en retard, relances (avant et après échéance) et suspension optionnelle pour impayé.
 * La suspension bloque les nouvelles demandes live ; elle ne supprime aucune donnée.
 */
final class DunningService
{
    public function __construct(
        private readonly PlatformSettings $settings,
        private readonly InvoiceStatusService $statuses,
        private readonly AuditLogger $audit,
    ) {}

    /** @return array{overdue: int, reminders: int, suspended: int} */
    public function run(?CarbonInterface $now = null): array
    {
        $now ??= now();
        $policy = $this->settings->billingPolicy();
        $result = ['overdue' => 0, 'reminders' => 0, 'suspended' => 0];

        Invoice::query()->whereIn('status', [InvoiceStatus::Issued, InvoiceStatus::PartiallyPaid])
            ->where('due_at', '<', $now)->get()
            ->each(function (Invoice $invoice) use (&$result) {
                $this->statuses->transition($invoice, InvoiceStatus::Overdue, 'Échéance dépassée.');
                $result['overdue']++;
            });

        $offsets = $policy['reminder_offsets_days'];
        sort($offsets);
        Invoice::query()->open()->whereNotNull('due_at')->get()->each(function (Invoice $invoice) use ($offsets, $now, &$result) {
            $due = $invoice->due_at;
            $reached = array_filter($offsets, fn (int $days) => $due->copy()->addDays($days)->lte($now));
            if (! $reached) {
                return;
            }
            $milestone = $due->copy()->addDays(max($reached));
            if ($invoice->last_reminder_at && $invoice->last_reminder_at->gte($milestone)) {
                return; // relance de ce palier déjà envoyée
            }

            $users = Business::findOrFail($invoice->business_id)->users()->get();
            Notification::send($users, new InvoiceReminderNotification($invoice, (int) $milestone->diffInDays($due, false) * -1));
            $invoice->update(['last_reminder_at' => $now]);
            $result['reminders']++;
        });

        if ($policy['suspension_enabled']) {
            $limit = $now->copy()->subDays($policy['suspension_after_days']);
            Invoice::query()->where('status', InvoiceStatus::Overdue)->where('mode', 'live')->where('due_at', '<=', $limit)
                ->get()->each(function (Invoice $invoice) use (&$result) {
                    $business = Business::findOrFail($invoice->business_id);
                    if ($business->status !== 'active') {
                        return;
                    }
                    $reason = CreditAllocator::SUSPENSION_PREFIX."Facture {$invoice->number} impayée.";
                    $business->update(['status' => 'suspended', 'suspended_reason' => $reason, 'suspended_at' => now()]);
                    $this->audit->record('business.suspended', $business, $reason, ['status' => 'active'], ['status' => 'suspended'], $business->id, 'system');
                    $result['suspended']++;
                });
        }

        return $result;
    }
}
