<?php

namespace App\Domain\Business;

use App\Domain\Audit\AuditLogger;
use App\Models\Business;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Inscription d'un commerçant : utilisateur + entreprise + appartenance « owner », atomiquement. */
final class MerchantRegistration
{
    public const DEFAULT_BUSINESS_NAME = 'Mon entreprise';

    public function __construct(private readonly AuditLogger $audit) {}

    /** @param array{name: string, email: string, password: string, business_name?: ?string} $data */
    public function register(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => strtolower($data['email']),
                'password' => $data['password'], // haché par le cast « hashed »
            ]);

            $business = Business::create([
                'name' => filled($data['business_name'] ?? null) ? $data['business_name'] : self::DEFAULT_BUSINESS_NAME,
                'status' => 'active',
            ]);
            $business->members()->create(['user_id' => $user->id, 'role' => 'owner']);

            $this->audit->record('merchant.registered', $business, businessId: $business->id, actorType: 'user', actorId: $user->id);

            // Recharge toutes les colonnes (valeurs par défaut de la base) avant la connexion automatique.
            return $user->refresh();
        });
    }
}
