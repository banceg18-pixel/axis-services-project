<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use Brick\Math\BigInteger;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    use HasUlids;

    // Les données entrantes sont toujours validées (FormRequest) avant affectation.
    protected $guarded = [];

    protected $hidden = ['notes_admin'];

    protected function casts(): array
    {
        return [
            'status' => InvoiceStatus::class,
            'period_start' => 'date',
            'period_end' => 'date',
            'subtotal' => 'string',
            'adjustments' => 'string',
            'total' => 'string',
            'amount_paid' => 'string',
            'issued_at' => 'datetime',
            'due_at' => 'datetime',
            'paid_at' => 'datetime',
            'last_reminder_at' => 'datetime',
        ];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function feeLedgerEntries(): HasMany
    {
        return $this->hasMany(FeeLedgerEntry::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(InvoiceSettlement::class);
    }

    public function scopeOpen(Builder $query): void
    {
        $query->whereIn('status', InvoiceStatus::open());
    }

    public function isOpen(): bool
    {
        return in_array($this->status, InvoiceStatus::open(), true);
    }

    /** Reste à payer, en unités. */
    public function outstanding(): BigInteger
    {
        return BigInteger::max(BigInteger::zero(), BigInteger::of($this->total)->minus($this->amount_paid));
    }
}
