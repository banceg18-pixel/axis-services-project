<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeeRule extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'fixed_fee_units' => 'string',
            'min_fee_units' => 'string',
            'valid_from' => 'datetime',
            'valid_to' => 'datetime',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    /** Motif de la règle par défaut créée depuis la configuration : signale un taux non approuvé. */
    public const DEMO_REASON = 'Valeur de démonstration issue de la configuration — tarif non approuvé.';

    public function isDemo(): bool
    {
        return $this->reason === self::DEMO_REASON;
    }
}
