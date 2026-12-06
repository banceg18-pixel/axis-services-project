<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class PaymentRequest extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'status' => PaymentStatus::class,
            'amount_requested' => 'string',
            'amount_expected' => 'string',
            'amount_received' => 'string',
            'expires_at' => 'datetime',
            'grace_until' => 'datetime',
            'detected_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'underpaid_accepted_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    /** Commission enregistrée pour cette demande (écriture de type « fee », unique). */
    public function fee(): HasOne
    {
        return $this->hasOne(FeeLedgerEntry::class)->where('type', 'fee');
    }

    /** Demandes visibles dans le contexte courant : entreprise et mode (test/live) séparés. */
    public function scopeForContext($query, string $businessId, string $mode)
    {
        return $query->where('business_id', $businessId)->where('mode', $mode);
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function walletAddress(): BelongsTo
    {
        return $this->belongsTo(WalletAddress::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(PaymentStatusHistory::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function feeEntry(): HasOne
    {
        return $this->hasOne(FeeLedgerEntry::class);
    }
}
