<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BlockchainTransfer extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'amount' => 'string',
            'block_timestamp' => 'datetime',
            'verified_at' => 'datetime',
            'is_simulated' => 'boolean',
        ];
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function reconciliationCase(): HasOne
    {
        return $this->hasOne(ReconciliationCase::class);
    }
}
