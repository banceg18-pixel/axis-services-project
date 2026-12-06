<?php

namespace App\Domain\Admin;

use App\Domain\Audit\AuditLogger;
use App\Models\Business;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Suspension et réactivation d'un commerçant. Une suspension bloque les nouvelles écritures
 * (création de demandes, etc.) mais ne supprime ni ne modifie aucune donnée ni aucun paiement.
 */
final class MerchantStatusService
{
    public function __construct(private readonly AuditLogger $audit) {}

    public function suspend(Business $business, User $by, string $reason): Business
    {
        return $this->change($business, $by, $reason, 'merchant.suspended', ['status' => 'suspended', 'suspended_reason' => $reason, 'suspended_at' => now()]);
    }

    public function reactivate(Business $business, User $by, string $reason): Business
    {
        return $this->change($business, $by, $reason, 'merchant.reactivated', ['status' => 'active', 'suspended_reason' => null, 'suspended_at' => null]);
    }

    private function change(Business $business, User $by, string $reason, string $action, array $attributes): Business
    {
        return DB::transaction(function () use ($business, $by, $reason, $action, $attributes) {
            $before = $business->only(['status', 'suspended_reason']);
            $business->forceFill($attributes)->save();
            $this->audit->record($action, $business, $reason, $before, $business->only(['status', 'suspended_reason']), $business->id, 'admin', $by->id);

            return $business;
        });
    }
}
