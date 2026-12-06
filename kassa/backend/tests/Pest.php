<?php

use App\Models\Business;
use App\Models\User;
use App\Models\WalletAddress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
| Les tests utilisent la base PostgreSQL dédiée « kassa_test » (voir phpunit.xml),
| réinitialisée par RefreshDatabase.
*/

pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in('Feature', 'Unit');

/** Adresse TRON syntaxiquement valide (Base58Check) servant de fixture — n'appartient à personne de connu. */
const TEST_TRON_ADDRESS = 'TLa2f6VPqDgRE67v1736s7bJ8Ray5wYjU7';

/** Crée un commerçant avec son entreprise ; $wallet ajoute une adresse principale vérifiée. */
function merchant(bool $wallet = true, string $address = TEST_TRON_ADDRESS): array
{
    $user = User::factory()->create();
    $business = Business::create(['name' => 'Atelier Test', 'status' => 'active']);
    $business->members()->create(['user_id' => $user->id, 'role' => 'owner']);

    $walletAddress = $wallet ? WalletAddress::create([
        'business_id' => $business->id,
        'network' => 'tron-mainnet',
        'address' => $address,
        'label' => 'Principal',
        'is_primary' => true,
        'verification_status' => 'verified',
        'verification_method' => 'signature',
        'verified_at' => now(),
        'usable_from' => now()->subDay(),
    ]) : null;

    return [$user, $business, $walletAddress];
}
