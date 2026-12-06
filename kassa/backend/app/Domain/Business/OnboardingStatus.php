<?php

namespace App\Domain\Business;

use App\Domain\Audit\AuditLogger;
use App\Domain\Identity\Exceptions\AccountActionRefused;
use App\Models\ApiKey;
use App\Models\Business;
use App\Models\PaymentRequest;
use App\Models\User;

/** État de l'assistant d'accueil, calculé à partir des données réelles. */
final class OnboardingStatus
{
    public function __construct(private readonly AuditLogger $audit) {}

    /** @return array{completed_at: ?string, steps: list<array{key: string, done: bool, required: bool}>} */
    public function for(Business $business, User $user): array
    {
        $primary = $business->primaryWallet();

        $steps = [
            ['key' => 'profile', 'done' => filled($business->name), 'required' => true],
            ['key' => 'billing', 'done' => $this->billingComplete($business), 'required' => true],
            ['key' => 'wallet', 'done' => $primary !== null, 'required' => true],
            ['key' => 'wallet_verification', 'done' => (bool) $primary?->isVerified(), 'required' => true],
            ['key' => 'notifications', 'done' => $user->notification_preferences !== null, 'required' => false],
            ['key' => 'first_payment_request', 'done' => PaymentRequest::where('business_id', $business->id)->exists(), 'required' => false],
            ['key' => 'api_guide', 'done' => ApiKey::where('business_id', $business->id)->exists(), 'required' => false],
        ];

        return ['completed_at' => $business->onboarding_completed_at?->toIso8601String(), 'steps' => $steps];
    }

    public function complete(Business $business, User $user): Business
    {
        $missing = collect($this->for($business, $user)['steps'])
            ->filter(fn ($step) => $step['required'] && ! $step['done'])
            ->pluck('key')->values()->all();

        if ($missing !== []) {
            throw new AccountActionRefused('Étapes obligatoires incomplètes : '.implode(', ', $missing).'.', 'onboarding_incomplete');
        }

        if ($business->onboarding_completed_at === null) {
            $business->update(['onboarding_completed_at' => now()]);
            $this->audit->record('business.onboarding_completed', $business, businessId: $business->id);
        }

        return $business;
    }

    private function billingComplete(Business $business): bool
    {
        return filled($business->legal_name) && filled($business->country)
            && filled($business->billing_address) && filled($business->billing_email);
    }
}
