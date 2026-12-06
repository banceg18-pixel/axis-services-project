<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Business extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'suspended_at' => 'datetime',
            'onboarding_completed_at' => 'datetime',
        ];
    }

    public function members(): HasMany
    {
        return $this->hasMany(BusinessMember::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'business_members');
    }

    public function walletAddresses(): HasMany
    {
        return $this->hasMany(WalletAddress::class);
    }

    public function paymentRequests(): HasMany
    {
        return $this->hasMany(PaymentRequest::class);
    }

    public function feeLedgerEntries(): HasMany
    {
        return $this->hasMany(FeeLedgerEntry::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function settlements(): HasMany
    {
        return $this->hasMany(Settlement::class);
    }

    public function apiKeys(): HasMany
    {
        return $this->hasMany(ApiKey::class);
    }

    public function webhookEndpoints(): HasMany
    {
        return $this->hasMany(WebhookEndpoint::class);
    }

    public function feeRules(): HasMany
    {
        return $this->hasMany(FeeRule::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function primaryWallet(): ?WalletAddress
    {
        return $this->walletAddresses()->where('is_primary', true)->whereNull('archived_at')->first();
    }
}
