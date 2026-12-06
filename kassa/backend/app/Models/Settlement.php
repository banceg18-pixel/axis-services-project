<?php

namespace App\Models;

use Brick\Math\BigInteger;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Settlement extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'amount' => 'string',
            'verified_at' => 'datetime',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function blockchainTransfer(): BelongsTo
    {
        return $this->belongsTo(BlockchainTransfer::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(InvoiceSettlement::class);
    }

    /** Part du règlement confirmé non encore imputée sur une facture (crédit / trop-perçu). */
    public function unallocated(): BigInteger
    {
        $allocated = (string) ($this->allocations()->sum('amount_allocated') ?: '0');

        return BigInteger::of($this->amount)->minus(BigInteger::of(explode('.', $allocated)[0]));
    }
}
