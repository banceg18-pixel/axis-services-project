<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CompanyProfile extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'is_active'           => 'boolean',
        'tax_rate'            => 'decimal:2',
        'mail_password'       => 'encrypted',
        'wc_consumer_secret'  => 'encrypted',
    ];

    public function clients(): HasMany
    {
        return $this->hasMany(Client::class);
    }

    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /** Société actuellement active. */
    public static function active(): ?self
    {
        return static::where('is_active', true)->first();
    }

    public function logoUrl(): ?string
    {
        return $this->logo_path ? asset('storage/'.$this->logo_path) : null;
    }

    public function hasSmtp(): bool
    {
        return filled($this->mail_host) && filled($this->mail_username) && filled($this->mail_password);
    }

    public function hasWoo(): bool
    {
        return filled($this->wc_store_url) && filled($this->wc_consumer_key);
    }
}
