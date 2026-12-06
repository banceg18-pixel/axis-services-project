<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WalletAddress extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected $hidden = ['verification_challenge'];

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'verification_amount_sun' => 'string',
            'verification_expires_at' => 'datetime',
            'verified_at' => 'datetime',
            'usable_from' => 'datetime',
            'archived_at' => 'datetime',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function paymentRequests(): HasMany
    {
        return $this->hasMany(PaymentRequest::class);
    }

    public function isVerified(): bool
    {
        return $this->verification_status === 'verified';
    }
}
