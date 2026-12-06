<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReconciliationCase extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'candidate_payment_request_ids' => 'array',
            'resolved_at' => 'datetime',
        ];
    }

    public function blockchainTransfer(): BelongsTo
    {
        return $this->belongsTo(BlockchainTransfer::class);
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }
}
