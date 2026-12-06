<?php

namespace App\Models;

use App\Models\Concerns\ScopedToUserCompany;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Quote extends Model
{
    use ScopedToUserCompany;

    protected $guarded = ['id'];

    protected $casts = [
        'valid_until'       => 'date',
        'total_amount'      => 'decimal:2',
        'discount_percent'  => 'decimal:2',
        'shipping_amount'   => 'decimal:2',
        'tax_rate_override' => 'decimal:2',
        'rib_sent'          => 'boolean',
        'sent_at'           => 'datetime',
        'accepted_at'       => 'datetime',
        'rejected_at'       => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Quote $quote) {
            if (empty($quote->public_token)) {
                $quote->public_token = Str::random(64);
            }
        });
    }

    public function companyProfile(): BelongsTo
    {
        return $this->belongsTo(CompanyProfile::class);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuoteItem::class)->orderBy('position');
    }

    /** Statuts considérés comme « envoyés » (onglet Devis envoyés). */
    public const SENT_STATUSES = ['sent', 'accepted', 'rejected', 'expired'];

    /** Numéro suivant : part du plus grand numéro existant, pour rester unique après une suppression. */
    public static function nextNumber(string $prefix): string
    {
        $base = sprintf('%s-%s-XX-', $prefix, now()->format('Y'));
        $last = static::withoutGlobalScopes()->where('quote_number', 'like', $base.'%')->pluck('quote_number')
            ->map(fn (string $number) => (int) substr($number, strlen($base)))
            ->max() ?? 0;

        return sprintf('%s%04d', $base, $last + 1);
    }

    /** Passe en Expiré les devis envoyés dont la date de validité est dépassée. */
    public static function expireOverdue(): void
    {
        static::where('status', 'sent')->whereDate('valid_until', '<', now())->update(['status' => 'expired']);
    }

    /** Le client ne peut répondre qu'à un devis envoyé et encore valable. */
    public function awaitsClientResponse(): bool
    {
        return $this->status === 'sent' && ! $this->isExpired();
    }

    /** Dernières commandes à traiter, affichées sous la cloche. */
    public static function notifications(int $limit = 5): array
    {
        return static::with('client')->where('status', 'received')->latest()->limit($limit)->get()
            ->map(fn (Quote $quote) => [
                'id'     => $quote->id,
                'number' => $quote->quote_number,
                'client' => $quote->client?->name,
                'date'   => $quote->created_at->format('d/m/Y'),
                'url'    => route('quotes.show', $quote),
            ])->all();
    }

    public function isExpired(): bool
    {
        return $this->valid_until && $this->valid_until->isPast()
            && ! in_array($this->status, ['accepted', 'rejected']);
    }

    public function publicUrl(): string
    {
        return url('/quote/'.$this->public_token);
    }

    /** Libellé + classes Tailwind du badge de statut. */
    public function statusBadge(): array
    {
        return match ($this->status) {
            'received' => ['Reçu', 'bg-purple-100 text-purple-800'],
            'draft'    => ['Brouillon', 'bg-gray-100 text-gray-800'],
            'sent'     => ['Envoyé', 'bg-yellow-100 text-yellow-800'],
            'accepted' => ['Accepté', 'bg-green-100 text-green-800'],
            'rejected' => ['Refusé', 'bg-red-100 text-red-800'],
            'expired'  => ['Expiré', 'bg-amber-100 text-amber-800'],
            default    => [$this->status, 'bg-gray-100 text-gray-800'],
        };
    }

    /** Libellé + emoji + classes du badge de source. */
    public function sourceBadge(): array
    {
        return match ($this->source) {
            'cart'          => ['🛒', 'Panier', 'bg-sky-100 text-sky-800 border-sky-200'],
            'quote_request' => ['📋', 'Demande de devis', 'bg-amber-100 text-amber-800 border-amber-200'],
            default         => ['✍️', 'Manuel', 'bg-gray-100 text-gray-700 border-gray-200'],
        };
    }
}
