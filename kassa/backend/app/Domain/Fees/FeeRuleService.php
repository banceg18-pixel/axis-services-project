<?php

namespace App\Domain\Fees;

use App\Domain\Audit\AuditLogger;
use App\Models\FeeRule;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * Changement de taux : une nouvelle règle clôt la précédente à sa date d'effet.
 * Jamais rétroactif : les commissions déjà enregistrées gardent leur règle.
 */
final class FeeRuleService
{
    public function __construct(private readonly AuditLogger $audit) {}

    /**
     * @param  array{scope: string, business_id?: ?string, rate_bps: int, fixed_fee_units?: string, min_fee_units?: string}  $data
     */
    public function create(array $data, CarbonInterface $validFrom, string $reason, User $by): FeeRule
    {
        if ($validFrom->lt(now()->subMinute())) {
            throw new InvalidArgumentException('Une règle de commission ne peut pas prendre effet dans le passé.');
        }

        $businessId = $data['scope'] === 'business' ? ($data['business_id'] ?? null) : null;
        if ($data['scope'] === 'business' && ! $businessId) {
            throw new InvalidArgumentException('Une règle spécifique exige un commerçant.');
        }

        return DB::transaction(function () use ($data, $validFrom, $reason, $by, $businessId) {
            $open = FeeRule::query()
                ->where('scope', $data['scope'])
                ->when($businessId, fn ($q) => $q->where('business_id', $businessId), fn ($q) => $q->whereNull('business_id'))
                ->where(fn ($q) => $q->whereNull('valid_to')->orWhere('valid_to', '>', $validFrom))
                ->lockForUpdate()
                ->get();

            foreach ($open as $rule) {
                $rule->update(['valid_to' => $rule->valid_from->gt($validFrom) ? $rule->valid_from : $validFrom]);
            }

            $rule = FeeRule::create([
                'scope' => $data['scope'],
                'business_id' => $businessId,
                'rate_bps' => $data['rate_bps'],
                'fixed_fee_units' => $data['fixed_fee_units'] ?? '0',
                'min_fee_units' => $data['min_fee_units'] ?? '0',
                'valid_from' => $validFrom,
                'created_by' => $by->id,
                'reason' => $reason,
            ]);

            $this->audit->record('fee_rule.created', $rule, $reason,
                ['closed_rules' => $open->map(fn ($r) => ['id' => $r->id, 'rate_bps' => $r->rate_bps])->all()],
                $rule->only(['scope', 'business_id', 'rate_bps', 'fixed_fee_units', 'min_fee_units']) + ['valid_from' => $validFrom->toIso8601String()],
                $businessId);

            return $rule;
        });
    }
}
