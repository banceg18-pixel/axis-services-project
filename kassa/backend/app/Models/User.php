<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;

// is_staff et admin_role_id ne sont jamais assignables en masse : uniquement via kassa:create-admin ou l'admin.
#[Fillable(['name', 'email', 'password', 'notification_preferences'])]
#[Hidden(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasUlids, Notifiable, TwoFactorAuthenticatable;

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'two_factor_confirmed_at' => 'datetime',
            'password' => 'hashed',
            'is_staff' => 'boolean',
            'notification_preferences' => 'array',
        ];
    }

    public function businesses(): BelongsToMany
    {
        return $this->belongsToMany(Business::class, 'business_members')->withPivot('role')->withTimestamps();
    }

    public function adminRole(): BelongsTo
    {
        return $this->belongsTo(AdminRole::class);
    }

    public function currentBusiness(): ?Business
    {
        return $this->businesses()->oldest('business_members.created_at')->first();
    }

    public function hasAdminPermission(string $permission): bool
    {
        if (! $this->is_staff || ! $this->adminRole) {
            return false;
        }

        $permissions = $this->adminRole->permissions;

        return in_array('*', $permissions, true) || in_array($permission, $permissions, true);
    }

    public function hasTwoFactorEnabled(): bool
    {
        return $this->two_factor_secret !== null && $this->two_factor_confirmed_at !== null;
    }

    /** Le personnel Kassa doit avoir confirmé la 2FA avant d'accéder à la console d'administration. */
    public function requiresTwoFactorSetup(): bool
    {
        return $this->is_staff && ! $this->hasTwoFactorEnabled();
    }

    public function membershipRole(Business $business): ?string
    {
        return $this->businesses()->whereKey($business->getKey())->first()?->pivot->role;
    }
}
